<?php

namespace App\Services\Chat;

use Illuminate\Support\Facades\DB;

/**
 * 2026-12-14: ვინ არის ახლა მაღაზიაში. წყარო — დასწრების „მოსვლა/წასვლა“ (HR გვერდი ატყობინებს ჩატს).
 * მოსვლაზე ფილიალის ჩატში თანამშრომლის სახელით იწერება „✅ მოვედი“ (დღეში ერთხელ).
 */
final class ChatPresence
{
    /** ცხელი ხაზი: თანამშრომელს ადმინისტრაციის სახელის გვერდით „დარეკვა“ ამ ნომერზე რეკავს. ცარიელი = ღილაკი არ ჩანს. */
    public const HOTLINE = '+995706706706';
    public const MARK = 'presence';

    public static function is(object $m): bool
    {
        return $m->source_ref !== null && str_contains((string) $m->source_ref, self::MARK);
    }

    public static function set(int $userId, string $unit, string $role, string $state): array
    {
        $day = now()->toDateString();
        $now = now();
        $posted = DB::transaction(function () use ($userId, $unit, $role, $state, $day, $now) {
            $row = DB::table('gm_chat_presence')->where('user_id', $userId)->where('day', $day)->lockForUpdate()->first();
            if ($state === 'out') {
                if ($row && $row->out_at === null) {
                    DB::table('gm_chat_presence')->where('id', $row->id)->update(['out_at' => $now, 'updated_at' => $now]);
                }
                return null;
            }
            if ($row) {
                DB::table('gm_chat_presence')->where('id', $row->id)->update(['out_at' => null, 'unit' => $unit, 'updated_at' => $now]);
                if ($row->message_id) {
                    return null;   // „მოვედი“ დღეში ერთხელ იწერება
                }
                $pid = (int) $row->id;
            } else {
                $pid = DB::table('gm_chat_presence')->insertGetId(['user_id' => $userId, 'unit' => $unit, 'day' => $day, 'in_at' => $now, 'created_at' => $now, 'updated_at' => $now]);
            }
            $mid = DB::table('gm_chat_messages')->insertGetId([
                'unit' => $unit, 'author_id' => $userId, 'author_kind' => 'human', 'author_role' => $role, 'body' => '✅ მოვედი',
                'status' => 'sent', 'source_ref' => json_encode([self::MARK]), 'created_at' => $now, 'updated_at' => $now,
            ]);
            DB::table('gm_chat_presence')->where('id', $pid)->update(['message_id' => $mid]);
            DB::table('gm_chat_reads')->upsert([['user_id' => $userId, 'unit' => $unit, 'last_id' => $mid, 'updated_at' => $now]], ['user_id', 'unit'], ['last_id', 'updated_at']);
            return $mid;
        });
        ChatPulse::bump();
        return ['ok' => true, 'posted' => (bool) $posted];
    }

    /** დღეს აქტიურები: [userId => 'HH:MM'] */
    public static function active(?string $unit = null): array
    {
        try {
            $q = DB::table('gm_chat_presence')->where('day', now()->toDateString())->whereNull('out_at');
            if ($unit !== null) {
                $q->where('unit', $unit);
            }
            $out = [];
            foreach ($q->get(['user_id', 'in_at']) as $r) {
                $out[(int) $r->user_id] = date('H:i', strtotime($r->in_at));
            }
            return $out;
        } catch (\Throwable $e) {
            return [];   // ცხრილი ჯერ არ არის (ატვირთვის წამები)
        }
    }

    /** ფილიალის ჩატისთვის: ვინ არის აქტიური; ადმინისტრაციას — ნომრებიც; თანამშრომელს — ცხელი ხაზი. */
    public static function forUnit(ChatAccess $a, string $unit): ?array
    {
        if (!preg_match('/^s\d+$/', $unit)) {
            return null;
        }
        $out = ['on' => (object) self::active($unit)];
        if ($a->staff()) {
            $ids = $a->members($unit);
            $tel = [];
            foreach ($ids ? DB::table('users')->whereIn('id', $ids)->get(['id', 'tel']) : [] as $u) {
                $t = preg_replace('/[^\d+]/', '', (string) $u->tel);
                if ($t !== '') {
                    $tel[(int) $u->id] = $t;
                }
            }
            $out['tel'] = (object) $tel;
        } elseif (self::HOTLINE !== '') {
            $out['hot'] = self::HOTLINE;
        }
        return $out;
    }
}
