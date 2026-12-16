<?php

namespace App\Http\Controllers\Chat;

use App\Http\Controllers\Controller;
use App\Services\Chat\ChatAccess;
use App\Services\Chat\ChatPhotos;
use App\Services\Chat\ChatPulse;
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
    /** საკუთარი შეტყობინების შესწორება/წაშლა — ამდენი საათის განმავლობაში (მფლობელს — ყოველთვის) */
    public const EDIT_HOURS = 24;

    /** ადმინები ჩატში AI-ის შემოთავაზებებსაც ხედავენ, თანამშრომელი — არა */
    private function vis(ChatAccess $a): array
    {
        return $a->staff() ? array_merge(self::VISIBLE, ['suggested']) : self::VISIBLE;
    }

    /** ჩატის ფანჯარაში: ხილული შეტყობინებები + წაშლილის ადგილას ნიშანი „შეტყობინება წაიშალა“ */
    private function threadVis(ChatAccess $a): array
    {
        return array_merge($this->vis($a), ['deleted']);
    }

    private function fresh(object $m): bool
    {
        return strtotime((string) $m->created_at) >= time() - self::EDIT_HOURS * 3600;
    }

    /** ტექსტის შესწორება: მხოლოდ საკუთარი, გაგზავნილი, ტექსტიანი შეტყობინება */
    private function canEdit(ChatAccess $a, object $m): bool
    {
        return $m->author_kind === 'human' && $m->status === 'sent' && (int) $m->author_id === (int) $a->user->id
            && !\App\Services\Chat\ChatPresence::is($m)   // „მოვედი“ ავტომატური ჩანაწერია
            && trim((string) $m->body) !== '' && ($a->owner() || $this->fresh($m));
    }

    /** წაშლა: საკუთარი (24 სთ), AI-ის პასუხი, რომელიც თვითონ გააგზავნა, ან მფლობელი — ნებისმიერი */
    private function canDelete(ChatAccess $a, object $m): bool
    {
        if (!in_array($m->status, self::VISIBLE, true)) {
            return false;
        }
        if ($a->owner()) {
            return true;
        }
        if (\App\Services\Chat\ChatPresence::is($m)) {
            return false;   // „მოვედი“-ს მხოლოდ მფლობელი შლის
        }
        $me = (int) $a->user->id;
        if ($m->author_kind === 'human') {
            return (int) $m->author_id === $me && $this->fresh($m);
        }
        return $m->author_kind === 'ai' && (int) $m->handled_by === $me && $this->fresh($m);
    }

    private function access(Request $request): ChatAccess
    {
        $a = ChatAccess::for($request->user());
        abort_unless($a, 403, 'ჩატზე წვდომა არ გაქვს.');
        return $a;
    }

    private function unitOrFail(ChatAccess $a, string $unit): string
    {
        abort_unless(preg_match('/^(s\d{1,9}|g\d{1,9}|p\d{1,9}|all)$/', $unit) && $a->can($unit), 404, 'ჩატი ვერ მოიძებნა.');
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
                'owner' => $a->owner(),
                'admin' => $a->role === 'admin',   // 2026-12-16: პირადი ჩატის დაწყება
                'unit' => $a->unit,
                'csrf' => csrf_token(),
                'api' => url('/chat/api'),
                'issue' => \Illuminate\Support\Facades\Route::has('admin.tickets.create') ? route('admin.tickets.create') : null,
                'back' => url('/hr'),
                'open' => (string) $request->query('u', ''),
                'teach' => \App\Services\Chat\AiAssistant::canTeach($request->user()),
                'lib' => $a->staff() ? url('/chat/library') : null,
                'ai' => \App\Http\Controllers\Chat\AiToolsController::boot($request->user()),   // 2026-12-16: 🎤/✨
                'aiAdmin' => $a->role === 'admin' ? url('/chat/ai-admin') : null,
            ],
        ])->header('Cache-Control', 'no-store');
    }

    /** ჩატების სია: ბოლო შეტყობინება, წაუკითხავი, „პასუხი სჭირდება“ */
    public function units(Request $request)
    {
        $a = $this->access($request);
        $pulse = ChatPulse::read();   // მოთხოვნის დასაწყისში: ამის შემდეგ მომხდარ ცვლილებას ბრაუზერი სიგნალით დაინახავს
        $units = $a->units();
        if (!$units) {
            return response()->json(['units' => [], 'pulse' => $pulse]);
        }
        $ids = array_keys($units);
        $me = (int) $a->user->id;
        $last = DB::table('gm_chat_messages')->whereIn('unit', $ids)->whereIn('status', self::VISIBLE)
            ->groupBy('unit')->selectRaw('unit, max(id) as id')->pluck('id', 'unit');
        $rows = $last->count() ? DB::table('gm_chat_messages')->whereIn('id', $last->values())->get()->keyBy('unit') : collect();
        $pics = $rows->count() ? DB::table('gm_chat_photos')->whereIn('message_id', $rows->pluck('id'))->groupBy('message_id')
            ->selectRaw('message_id, count(*) n')->pluck('n', 'message_id') : collect();
        $unread = $this->unreadQuery($a, $ids)->groupBy('m.unit')->selectRaw('m.unit, count(*) n, max(m.id) top')->get()->keyBy('unit');
        $sg = $a->staff() ? DB::table('gm_chat_messages')->whereIn('unit', $ids)->where('status', 'suggested')
            ->groupBy('unit')->selectRaw('unit, count(*) n')->pluck('n', 'unit') : collect();
        // 2026-12-14: „ყველა ობიექტზე“ გაგზავნილის ასლი ფილიალის ბოლო შეტყობინება ხდებოდა და უპასუხო კითხვას „პასუხი სჭირდება“
        // ნიშანი ეკარგებოდა. ასეთ ჩატებში ნიშანს ასლების წინა ბოლო შეტყობინებით ვითვლით.
        // 2026-12-15: ყველა ობიექტს თავისი ფერი — ნომერი ობიექტის რიგია ყველა ფილიალს შორის (ახალი ფილიალი ძველების ფერს არ ცვლის)
        $colorIx = [];
        try {
            $bids = array_map(fn ($b) => (string) $b['id'], $a->directory()['branches']);
            usort($bids, fn ($x, $y) => (int) substr($x, 1) <=> (int) substr($y, 1));
            $colorIx = array_flip($bids);
        } catch (\Throwable $e) {
            $colorIx = [];
        }
        $onBy = [];
        if ($a->staff()) {
            try {
                $onBy = DB::table('gm_chat_presence')->where('day', now()->toDateString())->whereNull('out_at')->groupBy('unit')->selectRaw('unit, count(*) as n')->pluck('n', 'unit')->all();
            } catch (\Throwable $e) {
                $onBy = [];
            }
        }
        $ask = [];
        if ($a->staff()) {
            $bc = $rows->filter(fn ($r) => $r->source_ref !== null && (str_contains((string) $r->source_ref, 'broadcast') || str_contains((string) $r->source_ref, 'presence')))->keys()->all();
            if ($bc) {
                $prev = DB::table('gm_chat_messages')->whereIn('unit', $bc)->whereIn('status', self::VISIBLE)
                    ->where(function ($w) { $w->whereNull('source_ref')->orWhere(fn ($x) => $x->where('source_ref', 'not like', '%broadcast%')->where('source_ref', 'not like', '%presence%')); })
                    ->groupBy('unit')->selectRaw('unit, max(id) as id')->pluck('id');
                $ask = $prev->count() ? DB::table('gm_chat_messages')->whereIn('id', $prev->all())->get()->keyBy('unit')->all() : [];
            }
        }
        $out = [];
        foreach ($units as $id => $name) {
            // 2026-12-15: ობიექტი, რომელზეც თანამშრომელი არავინაა, სიაში არ ჩანს (თუ იქ წაუკითხავი არ ელოდება)
            if ($a->staff() && ChatAccess::kind($id) === 'branch' && !$a->members((string) $id) && empty($unread[$id]->n)) {
                continue;
            }
            $m = $rows[$id] ?? null;
            $n = (int) ($pics[$m->id ?? 0] ?? 0);
            $snippet = '';
            if ($m) {
                $who = $m->author_kind === 'ai' ? '🤖' : ((int) $m->author_id === $me ? 'შენ' : $a->authorName((int) $m->author_id, $m->author_role));
                $text = $m->body !== null && $m->body !== '' ? Str::limit(preg_replace('/\s+/u', ' ', $m->body), 70) : ($n ? '📷 ფოტო' . ($n > 1 ? ' · ' . $n : '') : '');
                $snippet = ($who ? $who . ': ' : '') . $text;
            }
            $kind = ChatAccess::kind($id);
            $qm = $ask[$id] ?? $m;   // 2026-12-14: ბოლო შეტყობინება განცხადების ასლია → ვუყურებთ მის წინა შეტყობინებას
            $needs = $kind === 'branch' && $a->staff() && $qm && empty($qm->demand_id) && !\App\Services\Chat\ChatPresence::is($qm) && $qm->author_kind === 'human' && $qm->author_role === 'employee'
                && $qm->body !== null && trim($qm->body) !== '' && strtotime($qm->created_at) > time() - 3 * 86400
                && self::wantsAnswer((string) $qm->body);
            $out[] = [
                'id' => $id,
                'name' => $name,
                'kind' => $kind,
                'code' => $kind === 'all' ? '📣' : ($kind === 'group' ? '👥' : ($kind === 'person' ? ($a->staff() && (string) $id !== 'p' . $a->user->id ? '👤' : '🧸') : (preg_match('/^(N\d{3})\s*(.*)$/u', $name, $mm) ? $mm[1] : ''))),
                'title' => $kind === 'person' ? ($a->staff() && (string) $id !== 'p' . $a->user->id ? $name . $this->personBranch($a, (string) $id) : 'თოი · პირადი დამხმარე') : ($kind === 'branch' && preg_match('/^(N\d{3})\s*(.*)$/u', $name, $mm) ? trim($mm[2], " ,-") : $name),
                'last' => $snippet,
                'at' => $m ? date('c', strtotime($m->created_at)) : null,
                'lastId' => $m ? (int) $m->id : 0,
                'unread' => (int) ($unread[$id]->n ?? 0),
                'top' => (int) ($unread[$id]->top ?? 0),   // ბოლო წაუკითხავის ნომერი (ხმა ერთ შეტყობინებაზე ერთხელ)
                'needs' => (bool) $needs,
                'on' => $kind === 'branch' && $a->staff() ? (int) ($onBy[$id] ?? 0) : null,   // რამდენია ახლა მაღაზიაში
                'ci' => $kind === 'branch' ? ($colorIx[$id] ?? null) : null,   // ობიექტის ფერის ნომერი (მუდმივი: ობიექტების რიგით)
                'sg' => (int) ($sg[$id] ?? 0),
            ];
        }
        usort($out, fn ($x, $y) => [$y['sg'] > 0, $y['needs'], $y['lastId']] <=> [$x['sg'] > 0, $x['needs'], $x['lastId']]);
        $libPending = $a->staff() && \App\Services\Chat\AiAssistant::canTeach($a->user) ? (int) DB::table('gm_ai_library')->where('status', 'pending')->count() : null;
        // 2026-12-14: დახურული ჯგუფები მფლობელს სიის ბოლოში უჩანს — „აღდგენა“ ღილაკით
        $arch = $a->owner() ? DB::table('gm_chat_groups')->whereNotNull('archived_at')->orderByDesc('archived_at')->limit(30)->get(['id', 'name'])
            ->map(fn ($g) => ['id' => (int) $g->id, 'name' => (string) $g->name])->all() : [];
        return response()->json(['units' => $out, 'libPending' => $libPending, 'pulse' => $pulse, 'archived' => $arch])->header('Cache-Control', 'no-store');
    }

    /** ფილიალის ჩატი: ბოლო 30 (ან ?before=id-მდე წინა 30) */
    public function messages(Request $request, string $unit)
    {
        $a = $this->access($request);
        $this->unitOrFail($a, $unit);
        $pulse = ChatPulse::read();
        $q = DB::table('gm_chat_messages')->where('unit', $unit)->whereIn('status', $this->threadVis($a));
        if ($before = (int) $request->query('before', 0)) {
            $q->where('id', '<', $before);
        }
        $rows = $q->orderByDesc('id')->limit(self::PAGE + 1)->get();
        // 2026-12-14: სადამდე მქონდა წაკითხული (ხაზისთვის „ახალი შეტყობინებები“); null = ამ ჩატში პირველად ვარ
        $myRead = DB::table('gm_chat_reads')->where('user_id', (int) $a->user->id)->where('unit', $unit)->value('last_id');
        $more = $rows->count() > self::PAGE;
        $rows = $rows->take(self::PAGE)->reverse()->values();
        $kind = ChatAccess::kind($unit);
        $mem = $a->members($unit);
        $info = ['kind' => $kind, 'canWrite' => $a->canWrite($unit), 'pres' => \App\Services\Chat\ChatPresence::forUnit($a, $unit), 'iss' => $this->openIssues($a, $unit)];
        if ($kind === 'group') {
            $people = $a->people();
            // 2026-12-14: თანამშრომელს ადმინის სახელი აქაც არ უჩანს (შეტყობინებებშიც „ადმინისტრატორი“ წერია)
            $staff = $a->staff();
            $info['names'] = array_values(array_unique(array_filter(array_map(fn ($id) => (int) $id === (int) $a->user->id ? null
                : (!$staff && ($people[$id]['role'] ?? '') === 'admin' ? 'ადმინისტრატორი' : ($people[$id]['name'] ?? null)), $mem))));
            $info['canEdit'] = $a->owner();
        }
        return response()->json([
            'unit' => $unit,
            'more' => $more,
            'messages' => $this->present($a, $unit, $rows),
            'seen' => $this->seenBy($a, $unit),
            'members' => count($mem),
            'pulse' => $pulse,
            'myRead' => $myRead === null ? null : (int) $myRead,
        ] + $info)->header('Cache-Control', 'no-store');
    }

    /** ახალი შეტყობინებები (გახსნილ ჩატში ყოველ რამდენიმე წამში) */
    public function poll(Request $request, string $unit)
    {
        $a = $this->access($request);
        $this->unitOrFail($a, $unit);
        $pulse = ChatPulse::read();
        $after = (int) $request->query('after', 0);
        $rows = DB::table('gm_chat_messages')->where('unit', $unit)->whereIn('status', $this->threadVis($a))
            ->where('id', '>', $after)->orderBy('id')->limit(100)->get();
        $more = $rows->count() >= 100;   // კიდევ არის — ბრაუზერი მაშინვე ითხოვს შემდეგ ნაწილს
        // 2026-12-14: ორი ერთდროული გაგზავნისას პატარა ნომრიანი შეტყობინება შეიძლება გვიან ჩაიწეროს (ტრანზაქცია) და
        // „ჩემს ბოლოზე დიდი ნომერი“ მას ვეღარასდროს იპოვიდა. ამიტომ ბოლო 40 წამში დაწერილ, ჩემს ბოლოზე პატარა ნომრებსაც
        // ვაბრუნებთ (ცალკე, მაქს. 40 ცალი) — ბრაუზერი უკვე ნანახს თვითონ გამოტოვებს.
        if ($after > 0) {
            $late = DB::table('gm_chat_messages')->where('unit', $unit)->whereIn('status', $this->threadVis($a))
                ->where('id', '<=', $after)->where('id', '>', max(0, $after - 400))->where('created_at', '>=', now()->subSeconds(40))
                ->orderByDesc('id')->limit(40)->get();
            if ($late->count()) {
                $rows = $late->reverse()->values()->concat($rows);
            }
        }
        // ბოლო 2 დღეში შესწორებული ან წაშლილი (უკვე ჩატვირთულთაგან) — ეკრანზე რომ განახლდეს
        $mod = collect();
        if ($after > 0) {
            try {
                $mod = DB::table('gm_chat_messages')->where('unit', $unit)->where('id', '<=', $after)->where('updated_at', '>=', now()->subDays(2))
                    ->whereIn('status', $this->threadVis($a))
                    ->where(function ($w) { $w->whereNotNull('edited_at')->orWhere('status', 'deleted')->orWhereNotNull('demand_id'); })->orderBy('id')->limit(200)->get();
            } catch (\Throwable $e) {
                $mod = collect();   // სვეტები ჯერ არ დამატებულა (ატვირთვის წამები) — ჩატი ჩვეულებრივად აგრძელებს
            }
        }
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
            'mod' => $this->present($a, $unit, $mod),
            'pres' => \App\Services\Chat\ChatPresence::forUnit($a, $unit),
            'pulse' => $pulse,
            'more' => $more,
        ])->header('Cache-Control', 'no-store');
    }

    public function send(Request $request, string $unit)
    {
        $a = $this->access($request);
        $this->unitOrFail($a, $unit);
        abort_unless($a->canWrite($unit), 403, '„ყველა ობიექტზე“ წერს მხოლოდ მფლობელი.');
        $request->validate([
            'body' => ['nullable', 'string', 'max:2000'],
            'key' => ['nullable', 'string', 'max:40'],
            'reply_to' => ['nullable', 'integer'],
            'cm' => ['nullable', 'boolean'],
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
        // 2026-12-14: ერთი და იგივე გაგზავნა ორჯერ ერთდროულად (ცუდი ინტერნეტი, „თავიდან“) — მეორე ელოდება პირველს
        // და მის შედეგს იღებს; ორი ერთნაირი შეტყობინება აღარ ჩაიწერება.
        $lock = null;
        if ($key !== '') {
            try {
                $lock = \Illuminate\Support\Facades\Cache::lock('gmc-send-' . $me . '-' . md5($key), 60);
                $lock->block(15);
            } catch (\Throwable $e) {
                $lock = null;   // ვერ დაველოდეთ — ვაგრძელებთ ძველი წესით (ქვემოთ მაინც მოწმდება)
            }
        }
        try {
            return $this->sendLocked($request, $a, $unit, $body, $files, $me, $key);
        } finally {
            try {
                if ($lock) {
                    $lock->release();
                }
            } catch (\Throwable $e) {
            }
        }
    }

    private function sendLocked(Request $request, ChatAccess $a, string $unit, string $body, array $files, int $me, string $key)
    {
        if ($key !== '') {
            $dup = DB::table('gm_chat_messages')->where('author_id', $me)->where('client_key', $key)->first();
            if ($dup) {
                return response()->json(['ok' => true, 'message' => $this->present($a, $unit, collect([$dup]))[0] ?? null]);
            }
        }
        // ციტატით პასუხი: მხოლოდ იმავე ჩატის ხილულ შეტყობინებაზე
        $replyTo = (int) $request->input('reply_to', 0) ?: null;
        if ($replyTo && !DB::table('gm_chat_messages')->where('id', $replyTo)->where('unit', $unit)->whereIn('status', self::VISIBLE)->exists()) {
            $replyTo = null;
        }
        $stored = [];
        foreach ($files as $f) {
            $p = ChatPhotos::storeBytes((string) @file_get_contents($f->getRealPath()));
            if (!$p) {
                return response()->json(['ok' => false, 'message' => 'ფოტო ვერ წავიკითხე. სცადე JPG ან PNG.'], 422);
            }
            $stored[] = $p;
        }
        // ერთ ტრანზაქციაში: თავად შეტყობინება, ფოტოები და — „ყველა ობიექტზე“ გაგზავნისას — ასლი ყველა ფილიალის ჩატში
        // მფლობელის სახელით (ფოტოები იგივე ფაილებია). ან ყველაფერი ჩაიწერება, ან არაფერი.
        try {
        $cm = $replyTo && $request->boolean('cm');   // 2026-12-16: კომენტარი — ჩანს მშობელი შეტყობინების ქვეშ
        $id = DB::transaction(function () use ($unit, $me, $a, $body, $key, $stored, $replyTo, $cm) {
            $now = now();
            $id = DB::table('gm_chat_messages')->insertGetId([
                'unit' => $unit, 'author_id' => $me, 'author_kind' => 'human', 'author_role' => $a->role,
                'body' => $body !== '' ? $body : null, 'status' => 'sent', 'client_key' => $key !== '' ? $key : null,
                'reply_to' => $replyTo, 'source_ref' => $cm ? json_encode(['cm' => 1]) : null, 'created_at' => $now, 'updated_at' => $now,
            ]);
            foreach ($stored as $i => $p) {
                DB::table('gm_chat_photos')->insert($p + ['message_id' => $id, 'pos' => $i, 'created_at' => $now]);
            }
            DB::table('gm_chat_reads')->upsert([['user_id' => $me, 'unit' => $unit, 'last_id' => $id, 'updated_at' => $now]], ['user_id', 'unit'], ['last_id', 'updated_at']);
            if ($unit === ChatAccess::ALL) {
                foreach ($a->directory()['branches'] as $b) {
                    $cid = DB::table('gm_chat_messages')->insertGetId([
                        'unit' => $b['id'], 'author_id' => $me, 'author_kind' => 'human', 'author_role' => $a->role,
                        'body' => $body !== '' ? $body : null, 'status' => 'sent', 'source_ref' => json_encode(['broadcast' => $id]),
                        'created_at' => $now, 'updated_at' => $now,
                    ]);
                    foreach ($stored as $i => $p) {
                        DB::table('gm_chat_photos')->insert($p + ['message_id' => $cid, 'pos' => $i, 'created_at' => $now]);
                    }
                }
            }
            return $id;
        });
        } catch (\Throwable $e) {
            // 2026-12-14: ვერ ჩაიწერა — ფოტოს ფაილები დისკზე აღარ რჩება
            foreach ($stored as $p) {
                ChatPhotos::forget($p);
            }
            throw $e;
        }
        ChatPulse::bump();
        $row = DB::table('gm_chat_messages')->where('id', $id)->first();
        // თანამშრომლის კითხვაზე AI ამზადებს შემოთავაზებას — პასუხის გაგზავნის შემდეგ, რომ გამგზავნი არ დაელოდოს
        // + ბიბლიოთეკა სწავლობს: ეს ტექსტი რომელიმე კითხვის პასუხია? (ადმინისაც და თანამშრომლისაც)
        if ($body !== '' && ChatAccess::kind($unit) === 'branch') {   // ჯგუფები პირადია — AI არ კითხულობს
            $isEmp = $a->role === 'employee';
            app()->terminating(function () use ($id, $isEmp) {
                try {
                    if ($isEmp) {
                        \App\Services\Chat\AiAssistant::suggestFor($id);
                    }
                    if (\App\Services\Chat\AiAssistant::enabled() && \App\Services\Chat\AiLearner::learnFrom($id) !== null) {
                        ChatPulse::bump();   // 📚 ნიშანი (დასადასტურებელი) მფლობელთან მაშინვე გამოჩნდეს
                    }
                } catch (\Throwable $e) {
                    report($e);
                }
            });
        }
        return response()->json(['ok' => true, 'message' => $this->present($a, $unit, collect([$row]))[0]]);
    }

    /** „ყველა ობიექტზე“ გაგზავნილის ასლები ფილიალების ჩატებში */
    private function copiesOf(object $m)
    {
        // შედარება ჰარების გარეშე: ბაზამ JSON სვეტი სხვა ფორმით რომ შეინახოს ({"broadcast": 5}), მაინც იპოვის
        return DB::table('gm_chat_messages')->where('source_ref', 'like', '%broadcast%')
            ->whereRaw("replace(source_ref, ' ', '') = ?", [json_encode(['broadcast' => (int) $m->id])]);
    }

    /** საკუთარი შეტყობინების ტექსტის შესწორება. „ყველა ობიექტზე“ დაწერილი სწორდება ყველა ობიექტის ჩატში. */
    public function edit(Request $request, int $id)
    {
        $a = $this->access($request);
        $m = DB::table('gm_chat_messages')->where('id', $id)->first();
        abort_unless($m && $a->can($m->unit), 404);
        abort_unless($this->canEdit($a, $m), 403, 'ამ შეტყობინების შესწორება აღარ შეიძლება.');
        $request->validate(['body' => ['required', 'string', 'max:2000']], ['body.required' => 'ტექსტი ცარიელია. წასაშლელად აირჩიე „წაშლა“.', 'body.max' => 'შეტყობინება მაქსიმუმ 2000 სიმბოლოა.']);
        $body = trim((string) $request->input('body'));
        abort_if($body === '', 422, 'ტექსტი ცარიელია. წასაშლელად აირჩიე „წაშლა“.');
        if ($body !== (string) $m->body) {
            DB::transaction(function () use ($m, $id, $body) {
                $now = now();
                $set = ['body' => $body, 'edited_at' => $now, 'updated_at' => $now];
                $ids = [$id];
                if ($m->unit === ChatAccess::ALL) {
                    $ids = array_merge($ids, $this->copiesOf($m)->where('status', 'sent')->pluck('id')->all());
                }
                // პირველი შესწორებისას ორიგინალი ინახება (ისტორიისთვის)
                DB::table('gm_chat_messages')->whereIn('id', $ids)->whereNull('orig_body')->update(['orig_body' => DB::raw('body')]);
                DB::table('gm_chat_messages')->whereIn('id', $ids)->update($set);
                // მოთხოვნადი პროდუქტის შესწორება სიაშიც სწორდება (ნივთის მიბმა იხსნება — ტექსტი შეიცვალა)
                if (!empty($m->demand_id)) {
                    $stock = (int) substr((string) $m->unit, 1);
                    DB::table('requested_products')->where('id', $m->demand_id)->update([
                        'description' => mb_substr($body, 0, 2000), 'product_id' => null,
                        'service_record' => json_encode(self::demandRecord($body, $stock, null)), 'updated_at' => $now,
                    ]);
                }
            });
            ChatPulse::bump();
        }
        $row = DB::table('gm_chat_messages')->where('id', $id)->first();
        return response()->json(['ok' => true, 'message' => $this->present($a, $m->unit, collect([$row]))[0]]);
    }

    /** წაშლა (რბილი): ჩატში რჩება ნიშანი „შეტყობინება წაიშალა“. „ყველა ობიექტზე“ დაწერილი იშლება ყველა ობიექტის ჩატიდან. */
    public function remove(Request $request, int $id)
    {
        $a = $this->access($request);
        $m = DB::table('gm_chat_messages')->where('id', $id)->first();
        abort_unless($m && $a->can($m->unit), 404);
        abort_unless($this->canDelete($a, $m), 403, 'ამ შეტყობინების წაშლა არ შეიძლება.');
        $me = (int) $a->user->id;
        DB::transaction(function () use ($m, $id, $me) {
            $now = now();
            $ids = [$id];
            if ($m->unit === ChatAccess::ALL) {
                $ids = array_merge($ids, $this->copiesOf($m)->whereIn('status', self::VISIBLE)->pluck('id')->all());
            }
            DB::table('gm_chat_messages')->whereIn('id', $ids)->whereIn('status', self::VISIBLE)
                ->update(['status' => 'deleted', 'deleted_at' => $now, 'deleted_by' => $me, 'updated_at' => $now]);
            // წაშლილ კითხვაზე მომზადებული AI-ის შემოთავაზება აღარ არის საჭირო
            DB::table('gm_chat_messages')->whereIn('reply_to', $ids)->where('author_kind', 'ai')->where('status', 'suggested')
                ->update(['status' => 'dismissed', 'handled_by' => $me, 'updated_at' => $now]);
            // მოთხოვნადი პროდუქტის შეტყობინება წაიშალა → სიიდანაც ქრება (შეცდომით ჩაწერილი)
            if (!empty($m->demand_id)) {
                DB::table('requested_products')->where('id', $m->demand_id)->delete();
            }
            // 2026-12-14: ჩატის თვითონ გაგზავნილი პასუხი წაიშალა = პასუხი არასწორი იყო → მთვლელი ნულდება,
            // ისევ 3 უცვლელი გაგზავნაა საჭირო, სანამ თვითონ გააგზავნის
            if ($m->author_kind === 'ai' && !empty(((array) json_decode((string) $m->ai_meta, true))['auto'])) {
                $src = array_map('intval', (array) json_decode((string) $m->source_ref, true));
                if ($src) {
                    DB::table('gm_ai_library')->whereIn('id', $src)->update(['same_count' => 0]);
                    \App\Services\Chat\AiLibrary::forget();
                }
            }
        });
        ChatPulse::bump();
        $row = DB::table('gm_chat_messages')->where('id', $id)->first();
        return response()->json(['ok' => true, 'message' => $this->present($a, $m->unit, collect([$row]))[0]]);
    }

    public function react(Request $request, int $id)
    {
        $a = $this->access($request);
        $m = DB::table('gm_chat_messages')->where('id', $id)->whereIn('status', self::VISIBLE)->first();
        abort_unless($m && $a->can($m->unit), 404);
        $v = (string) $request->input('value', '');
        $me = (int) $a->user->id;
        $cur = DB::table('gm_chat_reactions')->where('message_id', $id)->where('user_id', $me)->value('value');
        // 2026-12-15: ✅/❌ ამოღებულია. ახალს აღარ ვინახავთ (ძველ, განუახლებელ გვერდებზეც); საკუთარის მოხსნა ისევ შეიძლება.
        if ($v !== '' && $v !== $cur) {
            return response()->json(['ok' => false, 'gone' => true, 'message' => 'ეს ღილაკი აღარ არის. გვერდი განაახლე.'], 410);
        }
        DB::table('gm_chat_reactions')->where('message_id', $id)->where('user_id', $me)->delete();
        ChatPulse::bump();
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
                ChatPulse::bump();   // გამგზავნს ✓✓ მაშინვე აენთოს
            }
        }
        return response()->json(['ok' => true]);
    }

    /** ყველა ჩატის წაუკითხავი ჯამი (ღილაკისთვის „💬 ჩატი · N“ HR-ში და პანელში) */
    public function unread(Request $request)
    {
        $pulse = ChatPulse::read();
        $a = ChatAccess::for($request->user());
        $units = $a ? $a->units() : [];
        if (!$units) {
            // off: ამ ანგარიშს ჩატი არ აქვს — ღილაკის სკრიპტი კითხვას წყვეტს
            return response()->json(['unread' => 0, 'top' => 0, 'pulse' => $pulse, 'off' => true])->header('Cache-Control', 'private, no-store');
        }
        // top — ბოლო წაუკითხავი შეტყობინების ნომერი: ბრაუზერი ერთ შეტყობინებაზე ხმას მხოლოდ ერთხელ გამოსცემს
        $r = $this->unreadQuery($a, array_keys($units))->selectRaw('count(*) n, max(m.id) top')->first();
        return response()->json(['unread' => (int) ($r->n ?? 0), 'top' => (int) ($r->top ?? 0), 'pulse' => $pulse])->header('Cache-Control', 'private, no-store');
    }

    /**
     * წაუკითხავი შეტყობინებები (სხვისი დაწერილი, ჩემი „ნანახის“ შემდეგ).
     * ადმინისტრაციას „ყველა ობიექტზე“ გაგზავნილის ასლები ფილიალების ჩატებში წაუკითხავად არ ეთვლება —
     * იგივე ტექსტი მათ „ყველა ობიექტზე“ ჩატში უკვე აქვთ (თორემ ერთი განცხადება 27 წაუკითხავ ჩატს აჩენდა).
     */
    private function unreadQuery(ChatAccess $a, array $units)
    {
        $me = (int) $a->user->id;
        $q = DB::table('gm_chat_messages as m')
            ->leftJoin('gm_chat_reads as r', function ($j) use ($me) { $j->on('r.unit', '=', 'm.unit')->where('r.user_id', '=', $me); })
            ->whereIn('m.unit', $units)->whereIn('m.status', self::VISIBLE)
            ->where(function ($w) use ($me) { $w->whereNull('m.author_id')->orWhere('m.author_id', '!=', $me); })
            ->whereRaw('m.id > coalesce(r.last_id, 0)')
            // 2026-12-14: ჩატი, რომელიც ჯერ არასდროს გამიხსნია (ახალი თანამშრომელი/ადმინი, სხვა ფილიალში გადასვლა):
            // წაუკითხავად ითვლება მხოლოდ ბოლო 7 დღე და არა მთელი ისტორია
            ->where(function ($w) { $w->whereNotNull('r.last_id')->orWhere('m.created_at', '>=', now()->subDays(7)); });
        if ($a->staff()) {
            $q->where(function ($w) { $w->whereNull('m.source_ref')->orWhere('m.source_ref', 'not like', '%broadcast%'); });
        }
        return $q;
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

    /**
     * „პასუხი სჭირდება“: კითხვა ან თხოვნა. „მოვედი“, „წავედი“, „ვკეტავ 2 წუთით“, „მადლობა“ — არა.
     */
    public static function wantsAnswer(string $t): bool
    {
        if (\App\Services\Chat\AiLearner::isQuestion($t)) {
            return true;
        }
        $p = ' ' . \App\Services\Chat\AiLibrary::norm($t) . ' ';
        foreach (['გთხოვ', 'დამირეკ', 'მომწერ', 'მჭირდება', 'გვჭირდება', 'გამიგზავნ', 'გამოგვიგზავნ', 'მოგვიტან', 'შეგიძლია', 'მინდა', 'პრობლემ', 'ვერ ', 'არ მუშაობს', 'გაფუჭ', 'დაგვეხმარ', 'მიშველ'] as $w) {
            if (str_contains($p, ' ' . $w) || str_contains($p, $w)) {
                return true;
            }
        }
        return false;
    }

    // ------------------------------------------------------------ ჯგუფები

    /** ვისი დამატება შეიძლება ჯგუფში (HR-ის შემადგენლობა) */
    /**
     * 2026-12-15: ვისი მონიშვნა შეიძლება ამ ჩატში (@სახელი): ფილიალი — იქაური თანამშრომლები და ადმინისტრაცია;
     * ჯგუფი — წევრები; საერთო არხი — ყველა. მე თვითონ სიაში არ ვარ.
     *
     * @return array<int, string>  users.id => სახელი
     */
    private function audience(ChatAccess $a, string $unit): array
    {
        $people = $a->people();
        if (ChatAccess::kind($unit) === 'branch') {
            $ids = array_keys(array_filter($people, fn ($p) => ($p['role'] === 'employee' && $p['unit'] === $unit) || $p['role'] !== 'employee'));
        } elseif (ChatAccess::kind($unit) === 'person') {
            // 2026-12-16: პირად ჩატში თანამშრომელი ადმინების სახელებს ვერ ხედავს; ადმინს — მხოლოდ ის თანამშრომელი
            $ids = $a->staff() ? [(int) substr($unit, 1)] : [];
        } else {
            $ids = $a->members($unit);
        }
        $out = [];
        foreach ($ids as $id) {
            if ((int) $id !== (int) $a->user->id && isset($people[(int) $id]) && $people[(int) $id]['name'] !== '') {
                $out[(int) $id] = $people[(int) $id]['name'];
            }
        }
        asort($out);
        return $out;
    }

    public function mentionable(Request $request, string $unit)
    {
        $a = $this->access($request);
        $unit = $this->unitOrFail($a, $unit);
        $out = [];
        foreach ($this->audience($a, $unit) as $id => $name) {
            $out[] = ['id' => $id, 'n' => $name];
        }
        return response()->json(['people' => $out, 'me' => (string) ($a->people()[(int) $a->user->id]['name'] ?? '')]);
    }

    /** 2026-12-15: ვინ ნახა შეტყობინება (ჩატი გახსნა ამ შეტყობინების შემდეგ) და ვის ჯერ არ უნახავს */
    public function seenList(Request $request, int $id)
    {
        $a = $this->access($request);
        $m = DB::table('gm_chat_messages')->where('id', $id)->first();
        abort_unless($m && $a->can((string) $m->unit), 404);
        $who = $this->audience($a, (string) $m->unit);
        unset($who[(int) $m->author_id]);
        $reads = $who ? DB::table('gm_chat_reads')->where('unit', $m->unit)->whereIn('user_id', array_keys($who))->get()->keyBy('user_id') : collect();
        $seen = [];
        $not = [];
        foreach ($who as $uid => $name) {
            $r = $reads[$uid] ?? null;
            if ($r && (int) $r->last_id >= $id) {
                $seen[] = ['n' => $name, 't' => $r->updated_at ? \Illuminate\Support\Carbon::parse($r->updated_at)->toIso8601String() : null];
            } else {
                $not[] = ['n' => $name];
            }
        }
        usort($seen, fn ($x, $y) => strcmp((string) $y['t'], (string) $x['t']));
        return response()->json(['seen' => $seen, 'not' => $not]);
    }

    /**
     * 2026-12-16: „🔎 პროდუქტის ძებნა“ მესიჯიდან — ვპოულობთ ნივთებს და ვაჩვენებთ ნაშთს ობიექტების მიხედვით.
     * ჯერ ყველა სიტყვით; თუ ვერ იპოვა — ყველაზე გრძელი სიტყვებით, ცალ-ცალკე (კითხვის სიტყვები გამოტოვებულია).
     */
    public function productSearch(Request $request)
    {
        $a = $this->access($request);
        $q = trim(preg_replace('/\s+/u', ' ', (string) $request->query('q', '')));
        $q = mb_substr($q, 0, 120);
        if (mb_strlen($q) < 2) {
            return response()->json(['items' => [], 'q' => $q]);
        }
        $base = fn () => \App\Models\Product::query()->where('is_hidden', 0);
        $found = $base()->gmSearch($q)->limit(12)->get();
        $used = $q;
        if ($found->isEmpty()) {
            $stop = ['გვაქვს', 'გაქვთ', 'აქვს', 'თუ', 'არა', 'რა', 'არის', 'ეს', 'ის', 'და', 'რომ', 'მაქვს', 'გვინდა', 'მინდა', 'ხომ', 'კი', 'რამე', 'ერთი', 'ცალი', 'ფასი', 'რამდენი', 'სად', 'მოდის', 'მომხმარებელი', 'კლიენტი', 'ითხოვს', 'ეძებს'];
            $words = array_values(array_filter(preg_split('/[\s,.!?;:()"\'«»„“]+/u', mb_strtolower($q)) ?: [], fn ($w) => mb_strlen($w) >= 3 && !in_array($w, $stop, true)));
            usort($words, fn ($x, $y) => mb_strlen($y) <=> mb_strlen($x));
            $words = array_slice(array_unique($words), 0, 4);
            // ორი გრძელი სიტყვა ერთად, მერე თითოეული ცალკე; სიტყვის ბოლოს (ბრუნვის ნიშანი) ვაჭრით
            $tries = [];
            if (count($words) >= 2) {
                $tries[] = $words[0] . ' ' . $words[1];
            }
            foreach ($words as $w) {
                $tries[] = $w;
                for ($cut = 1; $cut <= 3 && mb_strlen($w) - $cut >= 4; $cut++) {   // დათუნიები → დათუნი… (ბრუნვა/მრავლობითი)
                    $tries[] = mb_substr($w, 0, -$cut);
                }
            }
            foreach ($tries as $t) {
                $found = $base()->gmSearch($t)->limit(12)->get();
                if ($found->isNotEmpty()) {
                    $used = $t;
                    break;
                }
            }
        }
        $stocks = DB::table('stocks')->get(['id', 'infinati_stock_id', 'title'])->keyBy('infinati_stock_id');
        $mine = (int) ($a->user->stock?->infinati_stock_id ?? 0);
        $qty = $found->isEmpty() ? collect() : DB::table('product_stocks')->whereIn('product_id', $found->pluck('id'))->where('quantity', '>', 0)
            ->get(['product_id', 'stock_id', 'quantity'])->groupBy('product_id');
        $items = $found->map(function ($p) use ($qty, $stocks, $mine) {
            $rows = $qty[$p->id] ?? collect();
            $by = $rows->map(fn ($r) => ['n' => (string) ($stocks[$r->stock_id]->title ?? ('#' . $r->stock_id)), 'q' => (int) $r->quantity, 'me' => (int) $r->stock_id === $mine])
                ->sortByDesc(fn ($x) => [$x['me'], $x['q']])->values()->all();
            return [
                'id' => (int) $p->id, 'title' => (string) $p->title, 'barcode' => (string) $p->barcode,
                'price' => round((float) $p->sale_price, 2), 'thumb' => $p->img ? (string) $p->get_thumb_image : null,
                'url' => url('/product/' . $p->id),
                'total' => (int) $rows->sum('quantity'), 'mine' => (int) $rows->where('stock_id', $mine)->sum('quantity'), 'by' => array_slice($by, 0, 12),
            ];
        })->sortByDesc('total')->values();
        return response()->json(['items' => $items, 'q' => $q, 'used' => $used, 'hasMine' => $mine > 0])->header('Cache-Control', 'private, no-store');
    }

    /** 2026-12-16: პირადი ჩატის სიაში — თანამშრომლის ობიექტი სახელის გვერდით */
    private function personBranch(ChatAccess $a, string $unit): string
    {
        $u = $a->people()[(int) substr($unit, 1)]['unit'] ?? '';
        foreach ($a->directory()['branches'] as $b) {
            if ($b['id'] === $u) {
                return ' · ' . (preg_match('/^(N\d{3})/u', $b['name'], $mm) ? $mm[1] : $b['name']);
            }
        }
        return '';
    }

    /** 2026-12-16: ადმინი — თანამშრომლების სია პირადი ჩატის დასაწყებად */
    public function personList(Request $request)
    {
        $a = $this->access($request);
        abort_unless($a->role === 'admin', 403, 'მხოლოდ ადმინისტრაციისთვის.');
        $br = [];
        foreach ($a->directory()['branches'] as $b) {
            $br[$b['id']] = $b['name'];
        }
        $tel = [];   // 2026-12-16: ნომერი და „📞 დარეკვა“ სიაში (მხოლოდ ადმინს)
        foreach ($a->directory()['employees'] as $e) {
            $tel[(int) substr($e['id'], 1)] = preg_replace('/[^\d+]/', '', (string) ($e['phone'] ?? ''));
        }
        $out = [];
        foreach ($a->people() as $id => $p) {
            if ($p['role'] === 'employee' && $p['name'] !== '') {
                $out[] = ['id' => 'p' . $id, 'name' => $p['name'], 'unit' => $br[$p['unit']] ?? '', 'tel' => $tel[$id] ?? ''];
            }
        }
        usort($out, fn ($x, $y) => strcmp($x['name'], $y['name']));
        return response()->json(['people' => $out]);
    }

    public function people(Request $request)
    {
        $a = $this->access($request);
        abort_unless($a->owner(), 403, 'ჩატს ქმნის და მართავს მხოლოდ მფლობელი.');
        $br = [];
        foreach ($a->directory()['branches'] as $b) {
            $br[$b['id']] = $b['name'];
        }
        $out = [];
        foreach ($a->people() as $id => $p) {
            $out[] = ['id' => $id, 'name' => $p['name'], 'role' => $p['role'], 'unit' => $br[$p['unit']] ?? ''];
        }
        usort($out, fn ($x, $y) => [$x['role'] === 'employee', $x['name']] <=> [$y['role'] === 'employee', $y['name']]);
        return response()->json(['people' => $out, 'me' => (int) $a->user->id]);
    }

    public function groupGet(Request $request, int $id)
    {
        $a = $this->access($request);
        abort_unless($a->can('g' . $id), 404);
        $g = DB::table('gm_chat_groups')->where('id', $id)->first();
        return response()->json(['id' => $id, 'name' => $g->name, 'members' => ChatAccess::groupMembers($id)]);
    }

    /** ჯგუფის შექმნა / სახელის და წევრების შეცვლა / არქივი (ქმნის ადმინისტრაცია; ცვლის ადმინი-წევრი ან შემქმნელი) */
    public function groupSave(Request $request)
    {
        $a = $this->access($request);
        abort_unless($a->owner(), 403, 'ჩატს ქმნის და მართავს მხოლოდ მფლობელი.');
        $d = $request->validate([
            'id' => ['nullable', 'integer'],
            'name' => ['required', 'string', 'max:80'],
            'members' => ['array', 'max:200'],
            'members.*' => ['integer'],
            'archive' => ['nullable', 'boolean'],
        ], ['name.required' => 'ჯგუფს სახელი სჭირდება.']);
        $me = (int) $a->user->id;
        $valid = array_keys($a->people());
        $members = array_values(array_unique(array_merge([$me], array_intersect(array_map('intval', $d['members'] ?? []), $valid))));
        abort_if(count($members) < 2, 422, 'აირჩიე მინიმუმ ერთი წევრი.');
        $id = DB::transaction(function () use ($d, $me, $members, $a) {
            if (!empty($d['id'])) {
                $id = (int) $d['id'];
                abort_unless($a->can('g' . $id), 404, 'ჯგუფი ვერ მოიძებნა.');
                DB::table('gm_chat_groups')->where('id', $id)->update(['name' => trim($d['name']), 'updated_at' => now(),
                    'archived_at' => !empty($d['archive']) ? now() : null]);
                $old = ChatAccess::groupMembers($id);
                DB::table('gm_chat_group_members')->where('group_id', $id)->whereNotIn('user_id', $members)->delete();
                foreach (array_diff($members, $old) as $u) {
                    DB::table('gm_chat_group_members')->insert(['group_id' => $id, 'user_id' => $u, 'added_by' => $me, 'created_at' => now()]);
                }
            } else {
                $id = DB::table('gm_chat_groups')->insertGetId(['name' => trim($d['name']), 'created_by' => $me, 'created_at' => now(), 'updated_at' => now()]);
                foreach ($members as $u) {
                    DB::table('gm_chat_group_members')->insert(['group_id' => $id, 'user_id' => $u, 'added_by' => $me, 'created_at' => now()]);
                }
            }
            return $id;
        });
        ChatPulse::bump();
        return response()->json(['ok' => true, 'unit' => 'g' . $id]);
    }

    // ---------------- მოთხოვნადი პროდუქტი ჩატიდან (2026-12-14) ----------------
    // თანამშრომელი ჩატში ღილაკით „📦 მოთხოვნადი“ წერს, რა მოითხოვა მყიდველმა და არ გვაქვს. შეტყობინება ჩატში ნიშნით რჩება
    // და იმავე წამს იწერება პანელის „მოთხოვნად პროდუქციაში“ (requested_products) ამ ობიექტით — იგივე ჩანაწერი,
    // რასაც პანელის ფანჯარა ქმნის. ჩვეულებრივი შეტყობინება სიაში არ ხვდება: გამიჯნვა ღილაკით ხდება.

    private static function demandRecord(string $term, int $stock, ?int $productId): ?array
    {
        try {
            return \App\Services\DemandInventory::capture($term, $stock, null, $productId);
        } catch (\Throwable $e) {
            report($e);
            return null;   // ნაშთის სურათი ვერ აიღო — ჩანაწერი მაინც იქმნება
        }
    }

    private function demandStock(string $unit): int
    {
        abort_unless(preg_match('/^s(\d+)$/', $unit, $mm), 422, 'მოთხოვნადი პროდუქტი მხოლოდ ობიექტის ჩატში იწერება.');
        abort_unless(DB::table('stocks')->where('id', (int) $mm[1])->exists(), 422, 'ობიექტი ვერ მოიძებნა.');
        return (int) $mm[1];
    }

    private function canDemand(ChatAccess $a, object $m): bool
    {
        return $a->staff() && empty($m->demand_id) && !\App\Services\Chat\ChatPresence::is($m) && $m->status === 'sent' && $m->author_kind === 'human' && $m->author_id
            && preg_match('/^s\d+$/', (string) $m->unit) && !($m->source_ref && str_contains((string) $m->source_ref, 'broadcast'))
            && $m->body !== null && trim((string) $m->body) !== '' && mb_strlen((string) $m->body) <= 200;
    }

    /** ნივთის მოძებნა სახელით ან კოდით (არასავალდებულო მიბმა) */
    public function demandProducts(Request $request)
    {
        $a = $this->access($request);
        $q = trim((string) $request->query('q', ''));
        if (mb_strlen($q) < 2) {
            return response()->json(['items' => []]);
        }
        $rows = \App\Models\Product::query()->when(!$a->staff(), fn ($x) => $x->where('is_hidden', 0))
            ->gmSearch(mb_substr($q, 0, 80))->orderBy('title')->orderBy('id')->limit(6)->get(['id', 'title', 'barcode']);
        return response()->json(['items' => $rows->map(fn ($p) => ['id' => (int) $p->id, 't' => (string) $p->title, 'c' => (string) $p->barcode])->values()])
            ->header('Cache-Control', 'no-store');
    }

    public function demand(Request $request, string $unit)
    {
        $a = $this->access($request);
        abort_unless($a->canWrite($unit), 403);
        $stock = $this->demandStock($unit);
        $request->validate(['body' => ['required', 'string', 'max:200'], 'product_id' => ['nullable', 'integer'], 'key' => ['nullable', 'string', 'max:40']],
            ['body.required' => 'ჩაწერე ნივთის სახელი ან კოდი.', 'body.max' => 'ძალიან გრძელია — ჩაწერე მხოლოდ ნივთის სახელი ან კოდი.']);
        $body = trim(preg_replace('/\s+/u', ' ', (string) $request->input('body')));
        abort_if($body === '', 422, 'ჩაწერე ნივთის სახელი ან კოდი.');
        $me = (int) $a->user->id;
        $key = (string) $request->input('key', '');
        if ($key !== '') {
            $dup = DB::table('gm_chat_messages')->where('author_id', $me)->where('client_key', $key)->first();
            if ($dup) {
                return response()->json(['ok' => true, 'message' => $this->present($a, $unit, collect([$dup]))[0]]);
            }
        }
        $product = null;
        if ($request->filled('product_id')) {
            $product = \App\Models\Product::query()->when(!$a->staff(), fn ($x) => $x->where('is_hidden', 0))->find((int) $request->input('product_id'), ['id', 'title', 'barcode']);
        }
        $term = $product ? (string) $product->title : $body;
        $text = $product ? trim($product->title . ($product->barcode ? ' · ' . $product->barcode : '')) : $body;
        $id = DB::transaction(function () use ($a, $unit, $stock, $me, $term, $text, $product, $key) {
            $now = now();
            $rid = DB::table('requested_products')->insertGetId([
                'user_id' => $me, 'stock_id' => $stock, 'description' => $term, 'product_id' => $product?->id,
                'service_record' => json_encode(self::demandRecord($term, $stock, $product?->id)), 'created_at' => $now, 'updated_at' => $now,
            ]);
            $id = DB::table('gm_chat_messages')->insertGetId([
                'unit' => $unit, 'author_id' => $me, 'author_kind' => 'human', 'author_role' => $a->role, 'body' => mb_substr($text, 0, 2000),
                'status' => 'sent', 'client_key' => $key !== '' ? $key : null, 'demand_id' => $rid, 'created_at' => $now, 'updated_at' => $now,
            ]);
            DB::table('gm_chat_reads')->upsert([['user_id' => $me, 'unit' => $unit, 'last_id' => $id, 'updated_at' => $now]], ['user_id', 'unit'], ['last_id', 'updated_at']);
            return $id;
        });
        ChatPulse::bump();
        $row = DB::table('gm_chat_messages')->where('id', $id)->first();
        // ჩატი მაშინვე პასუხობს ნაშთით: გვაქვს თუ არა, სად და რამდენი
        $rid = \App\Services\Chat\StockAnswer::post($row, $stock, $product?->id, $term);
        $reply = $rid ? DB::table('gm_chat_messages')->where('id', $rid)->first() : null;
        return response()->json(['ok' => true, 'message' => $this->present($a, $unit, collect([$row]))[0],
            'reply' => $reply ? $this->present($a, $unit, collect([$reply]))[0] : null]);
    }

    /**
     * 2026-12-14: ამ ობიექტის მიმდინარე საკითხები (დასრულებული და შესრულებული არ ითვლება).
     * ადმინისტრაცია ხედავს ობიექტის ყველა თანამშრომლის საკითხს; თანამშრომელი — მხოლოდ იმას, რომელშიც თვითონ არის.
     */
    private function openIssues(ChatAccess $a, string $unit): ?array
    {
        if (ChatAccess::kind($unit) !== 'branch' || !preg_match('/^s\d+$/', $unit)) {
            return null;
        }
        try {
            $ids = $a->staff() ? $a->members($unit) : [(int) $a->user->id];
            if (!$ids) {
                return ['n' => 0, 'wait' => 0, 'work' => 0, 'url' => null];
            }
            $q = \App\Models\Ticket::query()->whereIn('tickets.status', ['pending', 'preparing', 'show_user'])
                ->whereHas('users', fn ($u) => $u->whereIn('users.id', $ids));
            \App\Models\Ticket::gmNotBug($q);
            $by = $q->get(['tickets.id', 'tickets.status'])->countBy('status');
            $wait = (int) ($by['pending'] ?? 0);
            $work = (int) ($by['preparing'] ?? 0) + (int) ($by['show_user'] ?? 0);
            return ['n' => $wait + $work, 'wait' => $wait, 'work' => $work,
                'url' => $a->staff() && \Illuminate\Support\Facades\Route::has('admin.tickets.index') ? route('admin.tickets.index', ['chat' => $unit]) : '/hr'];
        } catch (\Throwable $e) {
            return null;
        }
    }

    /** 2026-12-14: Web Push — გასაღები და მდგომარეობა ამ მომხმარებლისთვის. */
    public function pushInfo(Request $request)
    {
        $a = $this->access($request);
        if (!\App\Services\Chat\ChatPush::allowed($a)) {
            return response()->json(['on' => false]);
        }
        $v = \App\Services\Chat\ChatPush::vapid();
        return response()->json(['on' => (bool) $v, 'key' => $v['pub'] ?? null,
            'devices' => DB::table('gm_chat_push_subs')->where('user_id', (int) $a->user->id)->count()]);
    }

    public function pushSub(Request $request)
    {
        $a = $this->access($request);
        abort_unless(\App\Services\Chat\ChatPush::allowed($a), 403);
        $ep = (string) $request->input('endpoint');
        $k = (string) $request->input('keys.p256dh');
        $au = (string) $request->input('keys.auth');
        abort_unless(preg_match('#^https://[a-z0-9.-]+(:\d+)?/#i', $ep) && strlen($ep) <= 1000 && strlen(\App\Services\Chat\ChatPush::unb64($k)) === 65 && strlen(\App\Services\Chat\ChatPush::unb64($au)) >= 16, 422);
        $now = now();
        DB::table('gm_chat_push_subs')->upsert([[ 'user_id' => (int) $a->user->id, 'endpoint_hash' => sha1($ep), 'endpoint' => $ep, 'p256dh' => $k, 'auth' => $au,
            'ua' => mb_substr((string) $request->userAgent(), 0, 160), 'fails' => 0, 'created_at' => $now, 'updated_at' => $now ]],
            ['endpoint_hash'], ['user_id', 'p256dh', 'auth', 'ua', 'fails', 'updated_at']);
        return response()->json(['ok' => true]);
    }

    public function pushOff(Request $request)
    {
        $a = $this->access($request);
        DB::table('gm_chat_push_subs')->where('user_id', (int) $a->user->id)->where('endpoint_hash', sha1((string) $request->input('endpoint')))->delete();
        return response()->json(['ok' => true]);
    }

    /** საცდელი შეტყობინება ამ მომხმარებლის ყველა მოწყობილობაზე. */
    public function pushTest(Request $request)
    {
        $a = $this->access($request);
        abort_unless(\App\Services\Chat\ChatPush::allowed($a), 403);
        $subs = DB::table('gm_chat_push_subs')->where('user_id', (int) $a->user->id)->get();
        [$ok, $gone] = \App\Services\Chat\ChatPush::send($subs, ['title' => 'Giftoy ჩატი', 'body' => 'შეტყობინებები ჩართულია ✓', 'url' => '/chat', 'tag' => 'gm-test', 'id' => 0]);
        return response()->json(['ok' => true, 'sent' => $ok, 'devices' => $subs->count(), 'removed' => $gone]);
    }

    /** 2026-12-14: დასწრების გვერდი ატყობინებს „მოვედი/წავედი“ — მხოლოდ საკუთარ თავზე, მხოლოდ ფილიალის თანამშრომელი. */
    public function presence(Request $request)
    {
        $a = $this->access($request);
        $state = (string) $request->input('state');
        abort_unless(in_array($state, ['in', 'out'], true), 422);
        $me = (int) $a->user->id;
        $p = $a->people()[$me] ?? null;
        if (!$p || $p['role'] !== 'employee' || !preg_match('/^s\d+$/', (string) $p['unit'])) {
            return response()->json(['ok' => true, 'skipped' => true]);
        }
        return response()->json(\App\Services\Chat\ChatPresence::set($me, (string) $p['unit'], 'employee', $state));
    }

    /** უკვე დაწერილი შეტყობინების ჩაწერა მოთხოვნად პროდუქტებში (ადმინისტრაცია; ავტორად რჩება დამწერი) */
    public function toDemand(Request $request, int $id)
    {
        $a = $this->access($request);
        $m = DB::table('gm_chat_messages')->where('id', $id)->first();
        abort_unless($m && $a->can($m->unit), 404);
        abort_unless($this->canDemand($a, $m), 403, 'ამ შეტყობინებას მოთხოვნადში ვერ ჩაწერ.');
        $stock = $this->demandStock((string) $m->unit);
        $term = trim(preg_replace('/\s+/u', ' ', (string) $m->body));
        DB::transaction(function () use ($m, $id, $stock, $term) {
            $now = now();
            $n = DB::table('gm_chat_messages')->where('id', $id)->whereNull('demand_id')->lockForUpdate()->count();
            abort_unless($n, 409, 'უკვე ჩაწერილია.');
            $rid = DB::table('requested_products')->insertGetId([
                'user_id' => (int) $m->author_id, 'stock_id' => $stock, 'description' => $term, 'product_id' => null,
                'service_record' => json_encode(self::demandRecord($term, $stock, null)), 'created_at' => $m->created_at, 'updated_at' => $now,
            ]);
            DB::table('gm_chat_messages')->where('id', $id)->update(['demand_id' => $rid, 'updated_at' => $now]);
            // ამ შეტყობინებაზე მომზადებული AI-ის შემოთავაზება აღარ არის საჭირო
            DB::table('gm_chat_messages')->where('reply_to', $id)->where('author_kind', 'ai')->where('status', 'suggested')->update(['status' => 'dismissed', 'updated_at' => $now]);
        });
        ChatPulse::bump();
        $row = DB::table('gm_chat_messages')->where('id', $id)->first();
        \App\Services\Chat\StockAnswer::post($row, $stock, null, $term);   // პასუხი ნაშთით — ჩატში მოვა ჩვეულებრივი განახლებით
        return response()->json(['ok' => true, 'message' => $this->present($a, $m->unit, collect([$row]))[0]]);
    }

    /** 2026-12-14: დახურული ჯგუფის აღდგენა (მხოლოდ მფლობელი) — წევრები და მიმოწერა როგორც იყო */
    /** 2026-12-15: შეტყობინების გაზიარება შიდა ჯგუფში (ტექსტი + იგივე ფოტოები, ვისი და საიდანაა) */
    public function forward(Request $request, int $id)
    {
        $a = $this->access($request);
        $m = DB::table('gm_chat_messages')->where('id', $id)->whereIn('status', self::VISIBLE)->first();
        abort_unless($m && $a->can($m->unit) && $m->status !== 'suggested', 404);
        $to = (string) $request->input('to', '');
        abort_unless($to !== '' && $to !== $m->unit && ChatAccess::kind($to) === 'group' && $a->canWrite($to), 403, 'ამ ჯგუფში ვერ გააზიარებ.');
        $units = $a->units();
        $from = (string) ($units[$m->unit] ?? '');
        $by = $m->author_kind === 'ai' ? $a->authorName((int) $m->on_behalf_id, 'admin') : $a->authorName($m->author_id ? (int) $m->author_id : null, $m->author_role);
        $me = (int) $a->user->id;
        $nid = DB::transaction(function () use ($m, $to, $from, $by, $me, $a) {
            $now = now();
            $nid = DB::table('gm_chat_messages')->insertGetId([
                'unit' => $to, 'author_id' => $me, 'author_kind' => 'human', 'author_role' => $a->role,
                'body' => $m->body, 'status' => 'sent',
                'source_ref' => json_encode(['fwd' => (int) $m->id, 'from' => mb_substr($from, 0, 80), 'by' => mb_substr((string) $by, 0, 80)], JSON_UNESCAPED_UNICODE),
                'created_at' => $now, 'updated_at' => $now,
            ]);
            foreach (DB::table('gm_chat_photos')->where('message_id', $m->id)->orderBy('pos')->get() as $p) {
                $row = (array) $p;
                unset($row['id']);
                $row['message_id'] = $nid;
                $row['created_at'] = $now;
                DB::table('gm_chat_photos')->insert($row);
            }
            DB::table('gm_chat_reads')->upsert([['user_id' => $me, 'unit' => $to, 'last_id' => $nid, 'updated_at' => $now]], ['user_id', 'unit'], ['last_id', 'updated_at']);
            return $nid;
        });
        ChatPulse::bump();
        return response()->json(['ok' => true, 'id' => $nid, 'to' => $to, 'name' => (string) ($units[$to] ?? '')]);
    }

    public function groupRestore(Request $request, int $id)
    {
        $a = $this->access($request);
        abort_unless($a->owner(), 403, 'ჩატს ქმნის და მართავს მხოლოდ მფლობელი.');
        $g = DB::table('gm_chat_groups')->where('id', $id)->whereNotNull('archived_at')->first();
        abort_unless($g, 404, 'ჯგუფი ვერ მოიძებნა.');
        $me = (int) $a->user->id;
        DB::transaction(function () use ($id, $me) {
            DB::table('gm_chat_groups')->where('id', $id)->update(['archived_at' => null, 'updated_at' => now()]);
            if (!DB::table('gm_chat_group_members')->where('group_id', $id)->where('user_id', $me)->exists()) {
                DB::table('gm_chat_group_members')->insert(['group_id' => $id, 'user_id' => $me, 'added_by' => $me, 'created_at' => now()]);
            }
        });
        ChatPulse::bump();
        return response()->json(['ok' => true, 'unit' => 'g' . $id]);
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
        $myName = (string) ($a->people()[$me]['name'] ?? '');
        $myTag = $myName !== '' ? '@' . $myName : '';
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
        // ციტატა: რომელ შეტყობინებაზეა პასუხი (ადამიანის პასუხი ან AI-ის გაგზავნილი პასუხი კითხვაზე) — მხოლოდ იმავე ჩატიდან
        $quotes = [];
        $qIds = $rows->filter(fn ($m) => $m->reply_to && $m->status !== 'suggested' && $m->status !== 'deleted')->pluck('reply_to')->unique()->all();
        if ($qIds) {
            $qPics = DB::table('gm_chat_photos')->whereIn('message_id', $qIds)->distinct()->pluck('message_id')->flip();
            foreach (DB::table('gm_chat_messages')->whereIn('id', $qIds)->where('unit', $unit)->get() as $qm) {
                $gone = !in_array($qm->status, self::VISIBLE, true);
                $quotes[(int) $qm->id] = [
                    'id' => (int) $qm->id,
                    'n' => $qm->author_kind === 'ai' ? $a->authorName((int) $qm->on_behalf_id, 'admin') : $a->authorName($qm->author_id ? (int) $qm->author_id : null, $qm->author_role),
                    'b' => $gone ? null : (($t = trim(preg_replace('/\s+/u', ' ', (string) $qm->body))) !== '' ? mb_substr($t, 0, 140) : null),
                    'pic' => !$gone && isset($qPics[$qm->id]),
                    'gone' => $gone,
                ];
            }
        }
        $out = [];
        foreach ($rows as $m) {
            if ($m->status === 'deleted') {
                // წაშლილი: ტექსტი და ფოტოები აღარ იგზავნება ბრაუზერში
                $out[] = [
                    'id' => (int) $m->id,
                    'a' => $m->author_id ? (int) $m->author_id : null,
                    'n' => $m->author_kind === 'ai' ? $a->authorName((int) $m->on_behalf_id, 'admin') : $a->authorName($m->author_id ? (int) $m->author_id : null, $m->author_role),
                    'r' => $m->author_role, 'k' => $m->author_kind, 'b' => null,
                    't' => date('c', strtotime($m->created_at)), 'st' => 'deleted',
                    'mine' => (int) $m->author_id === $me && $m->author_kind === 'human',
                    'pics' => [], 'rx' => null, 'ai' => null, 'rt' => null, 'bc' => false,
                    'del' => ($m->deleted_by ?? null) && (int) $m->deleted_by !== (int) $m->author_id ? 'admin' : 'self',
                ];
                continue;
            }
            $ai = null;
            if ($m->author_kind === 'ai' && $a->staff()) {
                $meta = (array) json_decode((string) $m->ai_meta, true);
                $ai = [
                    'src' => array_values(array_filter(array_map(fn ($i) => isset($libT[$i]) ? ['id' => (int) $i, 't' => $libT[$i]] : null, (array) json_decode((string) $m->source_ref, true)))),
                    'mode' => $meta['mode'] ?? null,
                    'edited' => !empty($meta['edited']),
                    'auto' => !empty($meta['auto']),          // ჩატმა თვითონ გააგზავნა (პასუხი 3-ჯერ უცვლელად იყო გაგზავნილი)
                    'norule' => !empty($meta['norule']),      // წესი ბიბლიოთეკაში არ არის — სავარაუდო მონახაზი
                    'same' => isset($meta['same']) ? (int) $meta['same'] : null,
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
                'cm' => $m->reply_to && $m->author_kind === 'human' && $m->source_ref && str_contains((string) $m->source_ref, '"cm"'),
                'bc' => $m->author_kind === 'human' && $m->source_ref && str_contains((string) $m->source_ref, 'broadcast'),
                'q' => $m->reply_to && $m->status !== 'suggested' ? ($quotes[(int) $m->reply_to] ?? null) : null,
                'ed' => !empty($m->edited_at),
                'pr' => \App\Services\Chat\ChatPresence::is($m),   // „მოვედი“ (დასწრებიდან)
                'dm' => !empty($m->demand_id),   // მოთხოვნადი პროდუქტი (სიაშიც ჩაწერილია)
                'fw' => $m->author_kind === 'human' && $m->source_ref && str_contains((string) $m->source_ref, '"fwd"') ? (function ($r) { return ['u' => (string) ($r['from'] ?? ''), 'n' => (string) ($r['by'] ?? '')]; })((array) json_decode((string) $m->source_ref, true)) : null,
                'can' => ['e' => $this->canEdit($a, $m), 'd' => $this->canDelete($a, $m), 'dm' => $this->canDemand($a, $m)],
                'mt' => $myTag !== '' && (int) $m->author_id !== $me && mb_stripos((string) $m->body, $myTag) !== false,   // მე მომნიშნეს (@სახელი)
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

    /**
     * ✓✓: „მეორე მხარის“ მიერ ნანახი ბოლო id.
     *  - ფილიალის ჩატი, ვუყურებ ადმინისტრაციიდან → ითვლება მხოლოდ ამ ობიექტის თანამშრომლების ნახვა
     *    (სხვა ადმინმა რომ გახსნას ჩატი, ✓✓ არ უნდა აინთოს);
     *  - ფილიალის ჩატი, ვუყურებ თანამშრომელი → ითვლება ადმინისტრაციის ნახვა;
     *  - ჯგუფი და „ყველა ობიექტზე“ → ნებისმიერი სხვა წევრის ნახვა.
     */
    private function seenBy(ChatAccess $a, string $unit): int
    {
        $q = DB::table('gm_chat_reads')->where('unit', $unit)->where('user_id', '!=', (int) $a->user->id);
        if (ChatAccess::kind($unit) === 'branch') {
            $staff = $a->staff();
            $ids = array_keys(array_filter($a->people(), fn ($p) => $staff ? ($p['role'] === 'employee' && $p['unit'] === $unit) : $p['role'] !== 'employee'));
            if (!$ids) {
                return 0;
            }
            $q->whereIn('user_id', $ids);
        }
        return (int) $q->max('last_id');
    }
}
