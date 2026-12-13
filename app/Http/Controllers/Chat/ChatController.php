<?php

namespace App\Http\Controllers\Chat;

use App\Http\Controllers\Controller;
use App\Services\Chat\ChatAccess;
use App\Services\Chat\ChatPhotos;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * 2026-12-14: შიდა ჩატი ცალკე სერვისად (გვერდი /chat და API /chat/api/*).
 * HR-ის ძრავს და მის დიდ მონაცემს არ ეხება: ჩატი იტვირთება ნაწილ-ნაწილ (30 შეტყობინება), ფოტო — ფაილიდან.
 */
class ChatController extends Controller
{
    private const PAGE = 30;
    private const VISIBLE = ['sent', 'handed'];

    /** ადმინები ჩატში AI-ის შემოთავაზებებსაც ხედავენ, თანამშრომელი — არა */
    private function vis(ChatAccess $a): array
    {
        return $a->staff() ? array_merge(self::VISIBLE, ['suggested']) : self::VISIBLE;
    }

    private function access(Request $request): ChatAccess
    {
        $a = ChatAccess::for($request->user());
        abort_unless($a, 403, 'ჩატზე წვდომა არ გაქვს.');
        return $a;
    }

    private function unitOrFail(ChatAccess $a, string $unit): string
    {
        abort_unless(preg_match('/^s\d{1,9}$/', $unit) && $a->can($unit), 404, 'ჩატი ვერ მოიძებნა.');
        return $unit;
    }

    public function page(Request $request)
    {
        $a = $this->access($request);
        $me = $a->people()[(int) $a->user->id] ?? null;
        return response()->view('chat.app', [
            'boot' => [
                'me' => (int) $a->user->id,
                'name' => $me['name'] ?? trim($a->user->name . ' ' . $a->user->surname),
                'role' => $a->role,
                'staff' => $a->staff(),
                'unit' => $a->unit,
                'csrf' => csrf_token(),
                'api' => url('/chat/api'),
                'issue' => \Illuminate\Support\Facades\Route::has('admin.tickets.create') ? route('admin.tickets.create') : null,
                'back' => url('/hr'),
                'open' => (string) $request->query('u', ''),
                'teach' => \App\Services\Chat\AiAssistant::canTeach($request->user()),
                'lib' => $a->staff() ? url('/chat/library') : null,
            ],
        ])->header('Cache-Control', 'no-store');
    }

    /** ჩატების სია: ბოლო შეტყობინება, წაუკითხავი, „პასუხი სჭირდება“ */
    public function units(Request $request)
    {
        $a = $this->access($request);
        $units = $a->units();
        if (!$units) {
            return response()->json(['units' => []]);
        }
        $ids = array_keys($units);
        $me = (int) $a->user->id;
        $last = DB::table('gm_chat_messages')->whereIn('unit', $ids)->whereIn('status', self::VISIBLE)
            ->groupBy('unit')->selectRaw('unit, max(id) as id')->pluck('id', 'unit');
        $rows = $last->count() ? DB::table('gm_chat_messages')->whereIn('id', $last->values())->get()->keyBy('unit') : collect();
        $pics = $rows->count() ? DB::table('gm_chat_photos')->whereIn('message_id', $rows->pluck('id'))->groupBy('message_id')
            ->selectRaw('message_id, count(*) n')->pluck('n', 'message_id') : collect();
        $reads = DB::table('gm_chat_reads')->where('user_id', $me)->whereIn('unit', $ids)->pluck('last_id', 'unit');
        $unread = DB::table('gm_chat_messages as m')
            ->leftJoin('gm_chat_reads as r', function ($j) use ($me) { $j->on('r.unit', '=', 'm.unit')->where('r.user_id', '=', $me); })
            ->whereIn('m.unit', $ids)->whereIn('m.status', self::VISIBLE)
            ->where(function ($q) use ($me) { $q->whereNull('m.author_id')->orWhere('m.author_id', '!=', $me); })
            ->whereRaw('m.id > coalesce(r.last_id, 0)')
            ->groupBy('m.unit')->selectRaw('m.unit, count(*) n')->pluck('n', 'unit');
        $sg = $a->staff() ? DB::table('gm_chat_messages')->whereIn('unit', $ids)->where('status', 'suggested')
            ->groupBy('unit')->selectRaw('unit, count(*) n')->pluck('n', 'unit') : collect();
        $out = [];
        foreach ($units as $id => $name) {
            $m = $rows[$id] ?? null;
            $n = (int) ($pics[$m->id ?? 0] ?? 0);
            $snippet = '';
            if ($m) {
                $who = $m->author_kind === 'ai' ? '🤖' : ((int) $m->author_id === $me ? 'შენ' : $a->authorName((int) $m->author_id, $m->author_role));
                $text = $m->body !== null && $m->body !== '' ? Str::limit(preg_replace('/\s+/u', ' ', $m->body), 70) : ($n ? '📷 ფოტო' . ($n > 1 ? ' · ' . $n : '') : '');
                $snippet = ($who ? $who . ': ' : '') . $text;
            }
            $needs = $a->staff() && $m && $m->author_kind === 'human' && $m->author_role === 'employee'
                && $m->body !== null && trim($m->body) !== '' && strtotime($m->created_at) > time() - 3 * 86400;
            $out[] = [
                'id' => $id,
                'name' => $name,
                'code' => preg_match('/^(N\d{3})\s*(.*)$/u', $name, $mm) ? $mm[1] : '',
                'title' => preg_match('/^(N\d{3})\s*(.*)$/u', $name, $mm) ? trim($mm[2], " ,-") : $name,
                'last' => $snippet,
                'at' => $m ? date('c', strtotime($m->created_at)) : null,
                'lastId' => $m ? (int) $m->id : 0,
                'unread' => (int) ($unread[$id] ?? 0),
                'needs' => (bool) $needs,
                'sg' => (int) ($sg[$id] ?? 0),
            ];
        }
        usort($out, fn ($x, $y) => [$y['sg'] > 0, $y['needs'], $y['lastId']] <=> [$x['sg'] > 0, $x['needs'], $x['lastId']]);
        $libPending = $a->staff() && \App\Services\Chat\AiAssistant::canTeach($a->user) ? (int) DB::table('gm_ai_library')->where('status', 'pending')->count() : null;
        return response()->json(['units' => $out, 'libPending' => $libPending])->header('Cache-Control', 'no-store');
    }

    /** ფილიალის ჩატი: ბოლო 30 (ან ?before=id-მდე წინა 30) */
    public function messages(Request $request, string $unit)
    {
        $a = $this->access($request);
        $this->unitOrFail($a, $unit);
        $q = DB::table('gm_chat_messages')->where('unit', $unit)->whereIn('status', $this->vis($a));
        if ($before = (int) $request->query('before', 0)) {
            $q->where('id', '<', $before);
        }
        $rows = $q->orderByDesc('id')->limit(self::PAGE + 1)->get();
        $more = $rows->count() > self::PAGE;
        $rows = $rows->take(self::PAGE)->reverse()->values();
        return response()->json([
            'unit' => $unit,
            'more' => $more,
            'messages' => $this->present($a, $unit, $rows),
            'seen' => $this->seenBy($a, $unit),
            'members' => count($a->members($unit)),
        ])->header('Cache-Control', 'no-store');
    }

    /** ახალი შეტყობინებები (გახსნილ ჩატში ყოველ რამდენიმე წამში) */
    public function poll(Request $request, string $unit)
    {
        $a = $this->access($request);
        $this->unitOrFail($a, $unit);
        $after = (int) $request->query('after', 0);
        $rows = DB::table('gm_chat_messages')->where('unit', $unit)->whereIn('status', $this->vis($a))
            ->where('id', '>', $after)->orderBy('id')->limit(100)->get();
        // სხვა ადმინმა რომ გააგზავნოს/უარყოს შემოთავაზება — ეკრანიდან ქრება
        $gone = $a->staff() ? DB::table('gm_chat_messages')->where('unit', $unit)->where('author_kind', 'ai')
            ->whereIn('status', ['used', 'dismissed'])->where('updated_at', '>=', now()->subDays(2))->pluck('id')->map(fn ($x) => (int) $x)->all() : [];
        // ბოლო 2 დღის რეაქციები (სხვამ რომ დააჭიროს ✅/❌)
        $recent = DB::table('gm_chat_messages')->where('unit', $unit)->where('created_at', '>=', now()->subDays(2))->pluck('id');
        return response()->json([
            'messages' => $this->present($a, $unit, $rows),
            'rx' => $this->reactions($a, $recent->all()),
            'seen' => $this->seenBy($a, $unit),
            'gone' => $gone,
        ])->header('Cache-Control', 'no-store');
    }

    public function send(Request $request, string $unit)
    {
        $a = $this->access($request);
        $this->unitOrFail($a, $unit);
        $request->validate([
            'body' => ['nullable', 'string', 'max:2000'],
            'key' => ['nullable', 'string', 'max:40'],
            'photos' => ['nullable', 'array', 'max:6'],
            'photos.*' => ['file', 'max:' . (int) (ChatPhotos::MAX_BYTES / 1024)],
        ], [
            'body.max' => 'შეტყობინება მაქსიმუმ 2000 სიმბოლოა.',
            'photos.max' => 'ერთად მაქსიმუმ 6 ფოტო.',
            'photos.*.max' => 'ფოტო ძალიან დიდია (მაქს. 15 მბ).',
        ]);
        $body = trim((string) $request->input('body', ''));
        $files = (array) $request->file('photos', []);
        abort_if($body === '' && !$files, 422, 'ცარიელი შეტყობინება.');
        $me = (int) $a->user->id;
        $key = (string) $request->input('key', '');
        if ($key !== '') {
            $dup = DB::table('gm_chat_messages')->where('author_id', $me)->where('client_key', $key)->first();
            if ($dup) {
                return response()->json(['ok' => true, 'message' => $this->present($a, $unit, collect([$dup]))[0] ?? null]);
            }
        }
        $stored = [];
        foreach ($files as $f) {
            $p = ChatPhotos::storeBytes((string) @file_get_contents($f->getRealPath()));
            if (!$p) {
                return response()->json(['ok' => false, 'message' => 'ფოტო ვერ წავიკითხე. სცადე JPG ან PNG.'], 422);
            }
            $stored[] = $p;
        }
        $id = DB::transaction(function () use ($unit, $me, $a, $body, $key, $stored) {
            $id = DB::table('gm_chat_messages')->insertGetId([
                'unit' => $unit, 'author_id' => $me, 'author_kind' => 'human', 'author_role' => $a->role,
                'body' => $body !== '' ? $body : null, 'status' => 'sent', 'client_key' => $key !== '' ? $key : null,
                'created_at' => now(), 'updated_at' => now(),
            ]);
            foreach ($stored as $i => $p) {
                DB::table('gm_chat_photos')->insert($p + ['message_id' => $id, 'pos' => $i, 'created_at' => now()]);
            }
            DB::table('gm_chat_reads')->upsert([['user_id' => $me, 'unit' => $unit, 'last_id' => $id, 'updated_at' => now()]], ['user_id', 'unit'], ['last_id', 'updated_at']);
            return $id;
        });
        $row = DB::table('gm_chat_messages')->where('id', $id)->first();
        // თანამშრომლის კითხვაზე AI ამზადებს შემოთავაზებას — პასუხის გაგზავნის შემდეგ, რომ გამგზავნი არ დაელოდოს
        // + ბიბლიოთეკა სწავლობს: ეს ტექსტი რომელიმე კითხვის პასუხია? (ადმინისაც და თანამშრომლისაც)
        if ($body !== '') {
            $isEmp = $a->role === 'employee';
            app()->terminating(function () use ($id, $isEmp) {
                try {
                    if ($isEmp) {
                        \App\Services\Chat\AiAssistant::suggestFor($id);
                    }
                    if (\App\Services\Chat\AiAssistant::enabled()) {
                        \App\Services\Chat\AiLearner::learnFrom($id);
                    }
                } catch (\Throwable $e) {
                    report($e);
                }
            });
        }
        return response()->json(['ok' => true, 'message' => $this->present($a, $unit, collect([$row]))[0]]);
    }

    public function react(Request $request, int $id)
    {
        $a = $this->access($request);
        $m = DB::table('gm_chat_messages')->where('id', $id)->whereIn('status', self::VISIBLE)->first();
        abort_unless($m && $a->can($m->unit), 404);
        $v = (string) $request->input('value', '');
        $me = (int) $a->user->id;
        $cur = DB::table('gm_chat_reactions')->where('message_id', $id)->where('user_id', $me)->value('value');
        if ($v === '' || $v === $cur || !in_array($v, ['ok', 'no'], true)) {
            DB::table('gm_chat_reactions')->where('message_id', $id)->where('user_id', $me)->delete();
        } else {
            DB::table('gm_chat_reactions')->upsert([['message_id' => $id, 'user_id' => $me, 'value' => $v, 'created_at' => now()]], ['message_id', 'user_id'], ['value', 'created_at']);
        }
        return response()->json(['ok' => true, 'rx' => $this->reactions($a, [$id])[$id] ?? null]);
    }

    public function read(Request $request, string $unit)
    {
        $a = $this->access($request);
        $this->unitOrFail($a, $unit);
        $last = (int) $request->input('last', 0);
        $max = (int) DB::table('gm_chat_messages')->where('unit', $unit)->max('id');
        $last = min($last, $max);
        if ($last > 0) {
            $me = (int) $a->user->id;
            $cur = (int) DB::table('gm_chat_reads')->where('user_id', $me)->where('unit', $unit)->value('last_id');
            if ($last > $cur) {
                DB::table('gm_chat_reads')->upsert([['user_id' => $me, 'unit' => $unit, 'last_id' => $last, 'updated_at' => now()]], ['user_id', 'unit'], ['last_id', 'updated_at']);
            }
        }
        return response()->json(['ok' => true]);
    }

    /** ყველა ჩატის წაუკითხავი ჯამი (HR-ის ღილაკისთვის) */
    public function unread(Request $request)
    {
        $a = ChatAccess::for($request->user());
        if (!$a || !$a->units()) {
            return response()->json(['unread' => 0])->header('Cache-Control', 'no-store');
        }
        $me = (int) $a->user->id;
        $n = DB::table('gm_chat_messages as m')
            ->leftJoin('gm_chat_reads as r', function ($j) use ($me) { $j->on('r.unit', '=', 'm.unit')->where('r.user_id', '=', $me); })
            ->whereIn('m.unit', array_keys($a->units()))->whereIn('m.status', self::VISIBLE)
            ->where(function ($q) use ($me) { $q->whereNull('m.author_id')->orWhere('m.author_id', '!=', $me); })
            ->whereRaw('m.id > coalesce(r.last_id, 0)')->count();
        return response()->json(['unread' => $n])->header('Cache-Control', 'private, no-store');
    }

    public function photo(Request $request, int $id, string $size = 'f')
    {
        $a = $this->access($request);
        $p = DB::table('gm_chat_photos as p')->join('gm_chat_messages as m', 'm.id', '=', 'p.message_id')
            ->where('p.id', $id)->whereIn('m.status', self::VISIBLE)->first(['p.*', 'm.unit']);
        abort_unless($p && $a->can($p->unit), 404);
        $file = ChatPhotos::file($size === 's' && $p->thumb ? $p->thumb : $p->path);
        abort_unless($file, 404);
        return response()->file($file, [
            'Content-Type' => $size === 's' && $p->thumb ? 'image/jpeg' : $p->mime,
            'Cache-Control' => 'private, max-age=31536000, immutable',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    // ---------------------------------------------------------------------

    public function present(ChatAccess $a, string $unit, $rows): array
    {
        $rows = collect($rows);
        if (!$rows->count()) {
            return [];
        }
        $ids = $rows->pluck('id')->all();
        $pics = DB::table('gm_chat_photos')->whereIn('message_id', $ids)->orderBy('pos')->get()->groupBy('message_id');
        $rx = $this->reactions($a, $ids);
        $me = (int) $a->user->id;
        // AI: წყარო ჩანაწერების სათაურები და კითხვა, რომელზეც პასუხობს (მხოლოდ ადმინებს)
        $libT = [];
        $qs = [];
        if ($a->staff()) {
            $lib = [];
            foreach ($rows as $m) {
                if ($m->author_kind === 'ai' && $m->source_ref) {
                    $lib = array_merge($lib, (array) json_decode((string) $m->source_ref, true));
                }
            }
            $libT = $lib ? DB::table('gm_ai_library')->whereIn('id', array_unique($lib))->pluck('title', 'id')->all() : [];
            $rq = $rows->where('author_kind', 'ai')->where('status', 'suggested')->pluck('reply_to')->filter()->all();
            $qs = $rq ? DB::table('gm_chat_messages')->whereIn('id', $rq)->pluck('body', 'id')->all() : [];
        }
        $out = [];
        foreach ($rows as $m) {
            $ai = null;
            if ($m->author_kind === 'ai' && $a->staff()) {
                $meta = (array) json_decode((string) $m->ai_meta, true);
                $ai = [
                    'src' => array_values(array_filter(array_map(fn ($i) => isset($libT[$i]) ? ['id' => (int) $i, 't' => $libT[$i]] : null, (array) json_decode((string) $m->source_ref, true)))),
                    'mode' => $meta['mode'] ?? null,
                    'edited' => !empty($meta['edited']),
                    'q' => $m->status === 'suggested' ? mb_substr((string) ($qs[$m->reply_to] ?? ''), 0, 160) : null,
                    'by' => $m->handled_by ? $a->authorName((int) $m->handled_by, 'admin') : null,
                ];
            }
            $out[] = [
                'id' => (int) $m->id,
                'a' => $m->author_id ? (int) $m->author_id : null,
                'n' => $m->author_kind === 'ai' ? $a->authorName((int) $m->on_behalf_id, 'admin') : $a->authorName($m->author_id ? (int) $m->author_id : null, $m->author_role),
                'r' => $m->author_role,
                'k' => $m->author_kind,
                'b' => $m->body,
                't' => date('c', strtotime($m->created_at)),
                'st' => $m->status,
                'mine' => (int) $m->author_id === $me && $m->author_kind === 'human',
                'pics' => ($pics[$m->id] ?? collect())->map(fn ($p) => [
                    'id' => (int) $p->id,
                    's' => url('/chat/photo/' . $p->id . '/s'),
                    'f' => url('/chat/photo/' . $p->id . '/f'),
                    'w' => (int) $p->width, 'h' => (int) $p->height,
                ])->values()->all(),
                'rx' => $rx[$m->id] ?? null,
                'ai' => $ai,
                'rt' => $m->reply_to ? (int) $m->reply_to : null,
            ];
        }
        return $out;
    }

    private function reactions(ChatAccess $a, array $ids): array
    {
        if (!$ids) {
            return [];
        }
        $me = (int) $a->user->id;
        $out = [];
        foreach (DB::table('gm_chat_reactions')->whereIn('message_id', $ids)->get() as $r) {
            $o = $out[$r->message_id] ?? ['ok' => 0, 'no' => 0, 'me' => null];
            $o[$r->value] = ($o[$r->value] ?? 0) + 1;
            if ((int) $r->user_id === $me) {
                $o['me'] = $r->value;
            }
            $out[$r->message_id] = $o;
        }
        return $out;
    }

    /** სხვების მიერ ნანახი ბოლო id (ჩემი შეტყობინების ✓✓-სთვის) */
    private function seenBy(ChatAccess $a, string $unit): int
    {
        return (int) DB::table('gm_chat_reads')->where('unit', $unit)->where('user_id', '!=', (int) $a->user->id)->max('last_id');
    }
}
