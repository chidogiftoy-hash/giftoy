<?php

namespace App\Services\Chat;

use App\Services\Hr\HrDirectory;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * 2026-12-14: ძველი ჩატიდან (hr_chat_messages, ფილიალის შიდა ჯგუფები) ახალში გადატანა.
 * განმეორებით გაშვება უსაფრთხოა (legacy_id). ერთი გაგზავნის ნაწილები (sendId: ტექსტი + ფოტოები) ერთ შეტყობინებად ერთიანდება.
 * ფოტო data:image-დან ფაილად იწერება. ძველი ცხრილი არ იცვლება.
 */
class ChatLegacyImport
{
    public static function run(): array
    {
        $stat = ['seen' => 0, 'messages' => 0, 'photos' => 0, 'skipped' => 0, 'bad_photos' => 0];
        if (!Schema::hasTable('hr_chat_messages')) {
            return $stat;
        }
        $roles = [];
        foreach (HrDirectory::build()['employees'] as $e) {
            $roles[(int) substr($e['id'], 1)] = $e['role'];
        }
        $tz = config('app.timezone') ?: 'UTC';
        // 1) ერთი გავლა: მხოლოდ ტექსტი და ჩანაწერების id-ები (ფოტოები მეხსიერებაში არ ინახება)
        $groups = [];
        foreach (DB::table('hr_chat_messages')->where('kind', 'ig')->orderBy('sent_at')->orderBy('id')->cursor() as $row) {
            $stat['seen']++;
            $p = json_decode((string) $row->payload, true);
            unset($row);
            if (!is_array($p) || empty($p['unit']) || empty($p['byEmp']) || !preg_match('/^u(\d+)$/', (string) $p['byEmp'], $mm) || !preg_match('/^s\d+$/', (string) $p['unit'])) {
                $stat['skipped']++;
                continue;
            }
            $key = ($p['sendId'] ?? '') !== '' ? $p['unit'] . '|' . $p['byEmp'] . '|' . $p['sendId'] : 'one|' . ($p['id'] ?? '');
            $g = &$groups[$key];
            if (!$g) {
                $g = ['first' => (string) ($p['id'] ?? ''), 'unit' => (string) $p['unit'], 'user' => (int) $mm[1], 'at' => (string) ($p['at'] ?? ''), 'adm' => !empty($p['adm']), 'texts' => [], 'pics' => [], 'rx' => []];
            }
            if (isset($p['text']) && trim((string) $p['text']) !== '') {
                $g['texts'][] = trim((string) $p['text']);
            }
            if (!empty($p['pic']) && is_string($p['pic'])) {
                $g['pics'][] = (string) $p['id'];
            }
            foreach ((array) ($p['rx'] ?? []) as $who => $v) {
                if (preg_match('/^u?(\d+)$/', (string) $who, $w) && in_array($v, ['ok', 'no'], true)) {
                    $g['rx'][(int) $w[1]] = $v;
                }
            }
            unset($g, $p);
        }
        // 2) თითო გაგზავნა: ფოტოები სათითაოდ იკითხება და ფაილად იწერება
        foreach ($groups as $g) {
            $legacy = 'ig:' . $g['first'];
            if ($g['first'] === '' || DB::table('gm_chat_messages')->where('legacy_id', $legacy)->exists()) {
                continue;
            }
            $stored = [];
            foreach ($g['pics'] as $pid) {
                $pl = json_decode((string) DB::table('hr_chat_messages')->where('id', $pid)->value('payload'), true);
                $s = is_array($pl) && is_string($pl['pic'] ?? null) ? ChatPhotos::storeDataUrl($pl['pic']) : null;
                unset($pl);
                if ($s) {
                    $stored[] = $s;
                } else {
                    $stat['bad_photos']++;
                }
            }
            if (!$g['texts'] && !$stored) {
                $stat['skipped']++;
                continue;
            }
            try {
                $at = Carbon::parse($g['at'] !== '' ? $g['at'] : 'now')->setTimezone($tz);
            } catch (\Throwable $e) {
                $at = now();
            }
            $role = $roles[$g['user']] ?? ($g['adm'] ? 'admin' : 'employee');
            DB::transaction(function () use ($g, $legacy, $stored, $at, $role, &$stat) {
                $id = DB::table('gm_chat_messages')->insertGetId([
                    'unit' => $g['unit'], 'author_id' => $g['user'], 'author_kind' => 'human', 'author_role' => $role,
                    'body' => $g['texts'] ? implode("\n", $g['texts']) : null, 'status' => 'sent', 'legacy_id' => $legacy,
                    'created_at' => $at, 'updated_at' => $at,
                ]);
                foreach ($stored as $i => $p) {
                    DB::table('gm_chat_photos')->insert($p + ['message_id' => $id, 'pos' => $i, 'created_at' => $at]);
                    $stat['photos']++;
                }
                foreach ($g['rx'] as $uid => $v) {
                    DB::table('gm_chat_reactions')->insertOrIgnore(['message_id' => $id, 'user_id' => $uid, 'value' => $v, 'created_at' => $at]);
                }
                $stat['messages']++;
            });
        }
        return $stat;
    }

    /** გადმოტანილი ისტორია ყველასთვის „წაკითხულია“ (მხოლოდ ვისაც ჯერ ჩანაწერი არ აქვს) — რომ ჩართვისას ასობით წაუკითხავი არ გამოჩნდეს. */
    public static function markRead(): int
    {
        $max = DB::table('gm_chat_messages')->groupBy('unit')->selectRaw('unit, max(id) as id')->pluck('id', 'unit');
        if (!$max->count()) {
            return 0;
        }
        $n = 0;
        $now = now();
        foreach (HrDirectory::build()['employees'] as $e) {
            $uid = (int) substr($e['id'], 1);
            $units = in_array($e['role'], ['admin', 'manager'], true) ? $max->keys()->all() : array_filter([$e['unitId'] ?? '']);
            foreach ($units as $u) {
                if (isset($max[$u])) {
                    $n += DB::table('gm_chat_reads')->insertOrIgnore(['user_id' => $uid, 'unit' => $u, 'last_id' => (int) $max[$u], 'updated_at' => $now]);
                }
            }
        }
        return $n;
    }
}
