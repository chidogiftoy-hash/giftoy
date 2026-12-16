<?php

namespace App\Http\Controllers\Chat;

use App\Http\Controllers\Controller;
use App\Services\Chat\AiAssistant;
use App\Services\Chat\AiLibrary;
use App\Services\Chat\AiLearner;
use App\Services\Chat\ChatAccess;
use App\Services\Hr\HrDirectory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * 2026-12-14: შიდა ჩატის AI — შემოთავაზების გაგზავნა/უარყოფა (ყველა ადმინი) და ბიბლიოთეკა (ავსებს მხოლოდ მფლობელი).
 */
class ChatAiController extends Controller
{
    private const KINDS = ['rule' => 'წესი', 'product' => 'გვაქვს / მარაგი', 'price' => 'ფასი', 'exchange' => 'გაცვლა / დაბრუნება / გასწორება', 'other' => 'სხვა'];

    private function staff(Request $request): ChatAccess
    {
        $a = ChatAccess::for($request->user());
        abort_unless($a && $a->staff(), 403, 'მხოლოდ ადმინისტრაციისთვის.');
        return $a;
    }

    private function teacher(Request $request): ChatAccess
    {
        $a = $this->staff($request);
        abort_unless(AiAssistant::canTeach($request->user()), 403, 'ბიბლიოთეკას მხოლოდ მფლობელი ავსებს.');
        return $a;
    }

    /** შემოთავაზება: send (შეიძლება შესწორებული ტექსტით) | dismiss */
    /** 2026-12-14: ერთი პასუხის „თვითონ გაგზავნის“ ჩართვა/გამორთვა (მხოლოდ მფლობელი) */
    public function auto(Request $request, int $id)
    {
        $this->staff($request);
        abort_unless(AiAssistant::canTeach($request->user()), 403, 'ამას მხოლოდ მფლობელი ცვლის.');
        $request->validate(['on' => ['required', 'boolean']]);
        $n = DB::table('gm_ai_library')->where('id', $id)->update(['auto_off' => !$request->boolean('on'), 'updated_by' => (int) $request->user()->id]);
        abort_unless($n || DB::table('gm_ai_library')->where('id', $id)->exists(), 404, 'ჩანაწერი ვერ მოიძებნა.');
        AiLibrary::forget();
        return response()->json(['ok' => true]);
    }

    public function suggestion(Request $request, int $id)
    {
        $a = $this->staff($request);
        $request->validate(['action' => ['required', 'in:send,dismiss'], 'body' => ['nullable', 'string', 'max:2000']]);
        $s = DB::table('gm_chat_messages')->where('id', $id)->where('author_kind', 'ai')->first();
        abort_unless($s && $a->can($s->unit), 404, 'შემოთავაზება ვერ მოიძებნა.');
        $me = (int) $a->user->id;
        if ($request->input('action') === 'dismiss') {
            $n = DB::table('gm_chat_messages')->where('id', $id)->where('status', 'suggested')
                ->update(['status' => 'dismissed', 'handled_by' => $me, 'updated_at' => now()]);
            abort_unless($n, 409, 'ეს შემოთავაზება უკვე დამუშავდა.');
            \App\Services\Chat\ChatPulse::bump();
            return response()->json(['ok' => true]);
        }
        $body = trim((string) $request->input('body', ''));
        $orig = (string) $s->body;
        $body = $body !== '' ? $body : $orig;
        $edited = AiLibrary::norm($body) !== AiLibrary::norm($orig);
        $newId = DB::transaction(function () use ($s, $id, $me, $body, $edited) {
            $n = DB::table('gm_chat_messages')->where('id', $id)->where('status', 'suggested')
                ->update(['status' => 'used', 'handled_by' => $me, 'updated_at' => now()]);
            abort_unless($n, 409, 'ეს შემოთავაზება უკვე დამუშავდა.');
            $meta = (array) json_decode((string) $s->ai_meta, true) + ['suggestion' => $id];
            $meta['edited'] = $edited;
            $newId = DB::table('gm_chat_messages')->insertGetId([
                'unit' => $s->unit, 'author_id' => null, 'author_kind' => 'ai', 'author_role' => 'admin',
                'on_behalf_id' => $s->on_behalf_id ?: AiAssistant::ownerId(), 'body' => $body, 'status' => 'sent',
                'reply_to' => $s->reply_to, 'source_ref' => $s->source_ref, 'ai_meta' => json_encode($meta, JSON_UNESCAPED_UNICODE),
                'handled_by' => $me, 'created_at' => now(), 'updated_at' => now(),
            ]);
            $src = array_map('intval', (array) json_decode((string) $s->source_ref, true));
            if ($src) {
                DB::table('gm_ai_library')->whereIn('id', $src)->update(['uses' => DB::raw('uses + 1'), 'last_used_at' => now()]);
            }
            // 2026-12-14: გაგზავნების დათვლა. უცვლელად გაგზავნა = +1 (3-ის შემდეგ ჩატი თვითონ პასუხობს);
            // შესწორება = ძველი პასუხის მთვლელი ნულდება, ახალი ვარიანტი 1-დან იწყებს.
            if (count($src) === 1) {
                DB::table('gm_ai_library')->where('id', $src[0])->update($edited ? ['same_count' => 0] : ['same_count' => DB::raw('same_count + 1')]);
            }
            // წესის გარეშე დაწერილი მონახაზი უცვლელად გაიგზავნა → ეს პასუხი ახლა ნასწავლია (1-ელი გაგზავნა)
            if (!$src && !$edited && $s->reply_to) {
                $q0 = (string) DB::table('gm_chat_messages')->where('id', $s->reply_to)->value('body');
                if (trim($q0) !== '') {
                    DB::table('gm_ai_library')->insert([
                        'kind' => 'other', 'title' => mb_substr(preg_replace('/\s+/u', ' ', $q0), 0, 120), 'question' => $q0, 'answer' => $body,
                        'status' => 'pending', 'origin' => 'draft', 'unit' => $s->unit, 'source_question_id' => $s->reply_to, 'source_message_id' => $newId,
                        'created_by' => $me, 'same_count' => 1, 'created_at' => now(), 'updated_at' => now(),
                    ]);
                }
            }
            // შესწორება = სწავლა: ახალი ვარიანტი მფლობელს დასადასტურებლად
            if ($edited && $s->reply_to) {
                $q = (string) DB::table('gm_chat_messages')->where('id', $s->reply_to)->value('body');
                if ($q !== '') {
                    $first = $src[0] ?? null;
                    $old = $first ? DB::table('gm_ai_library')->where('id', $first)->first() : null;
                    DB::table('gm_ai_library')->insert([
                        'kind' => $old->kind ?? 'other', 'title' => $old->title ?? mb_substr(preg_replace('/\s+/u', ' ', $q), 0, 120), 'question' => $q, 'answer' => $body,
                        'status' => 'pending', 'origin' => 'edit', 'unit' => $s->unit, 'source_question_id' => $s->reply_to, 'source_message_id' => $newId,
                        'conflict_with' => $old ? $old->id : null, 'created_by' => $me, 'same_count' => 1, 'created_at' => now(), 'updated_at' => now(),
                    ]);
                }
            }
            DB::table('gm_chat_reads')->upsert([['user_id' => $me, 'unit' => $s->unit, 'last_id' => $newId, 'updated_at' => now()]], ['user_id', 'unit'], ['last_id', 'updated_at']);
            return $newId;
        });
        AiLibrary::forget();
        \App\Services\Chat\ChatPulse::bump();
        $row = DB::table('gm_chat_messages')->where('id', $newId)->first();
        return response()->json(['ok' => true, 'message' => app(ChatController::class)->present($a, $s->unit, collect([$row]))[0]]);
    }

    // ------------------------------------------------------------ ბიბლიოთეკა

    public function page(Request $request)
    {
        $a = $this->staff($request);
        return response()->view('chat.library', ['boot' => [
            'teach' => AiAssistant::canTeach($request->user()),
            'csrf' => csrf_token(),
            'api' => url('/chat/api'),
            'chat' => url('/chat'),
            'kinds' => self::KINDS,
            'from' => (int) $request->query('from', 0),
            'aiAdmin' => \App\Services\Hr\HrDirectory::roleOf($request->user()) === 'admin' ? url('/chat/ai-admin') : null,
        ]])->header('Cache-Control', 'no-store');
    }

    public function list(Request $request)
    {
        $this->staff($request);
        $rows = DB::table('gm_ai_library')->orderByRaw("case status when 'pending' then 0 when 'active' then 1 else 2 end")->orderByDesc('updated_at')->get();
        $names = DB::table('users')->whereIn('id', $rows->pluck('created_by')->merge($rows->pluck('updated_by'))->filter()->unique())->get(['id', 'name', 'surname'])
            ->mapWithKeys(fn ($u) => [$u->id => trim($u->name . ' ' . $u->surname)]);
        $key = AiAssistant::key() !== '';
        // გასაღების არსებობისას დასადასტურებლებს AI ასწორებს (პასუხის გაგზავნის შემდეგ, რომ გვერდი არ დააყოვნოს)
        $toPolish = $key && AiAssistant::enabled() && !AiAssistant::paused() ? $rows->where('status', 'pending')->where('polished', false)->count() : 0;
        if ($toPolish) {
            app()->terminating(function () {
                try {
                    AiLearner::polishPending();
                } catch (\Throwable $e) {
                    report($e);
                }
            });
        }
        $units = [];
        foreach (HrDirectory::cached()['branches'] as $b) {
            $units[$b['id']] = $b['name'];
        }
        $byId = $rows->keyBy('id');
        $qa = [];   // კითხვის ავტორი (ვინ იკითხა)
        $qIds = $rows->pluck('source_question_id')->filter()->all();
        if ($qIds) {
            $people = (new ChatAccess($request->user(), 'admin'))->people();
            foreach (DB::table('gm_chat_messages')->whereIn('id', $qIds)->get(['id', 'author_id']) as $m) {
                $qa[$m->id] = $people[(int) $m->author_id]['name'] ?? null;
            }
        }
        return response()->json([
            'items' => $rows->map(fn ($r) => [
                'id' => (int) $r->id, 'kind' => $r->kind, 'title' => $r->title, 'question' => (string) $r->question, 'answer' => $r->answer,
                'tags' => (string) $r->tags, 'status' => $r->status, 'uses' => (int) $r->uses,
                // გაგზავნების დათვლა: უცვლელად გაგზავნილი / თვითონ გაგზავნილი / თვითონ გაგზავნა ჩართულია?
                'same' => (int) ($r->same_count ?? 0), 'autoN' => (int) ($r->auto_count ?? 0), 'autoOff' => !empty($r->auto_off),
                'auto' => (int) ($r->same_count ?? 0) >= AiAssistant::AUTO_AFTER && empty($r->auto_off) && in_array($r->status, ['active', 'pending'], true),
                'last' => $r->last_used_at ? date('c', strtotime($r->last_used_at)) : null,
                'by' => $names[$r->updated_by ?: $r->created_by] ?? null, 'at' => date('c', strtotime($r->updated_at)),
                'src' => $r->source_message_id ? (int) $r->source_message_id : null,
                'origin' => $r->origin, 'seen' => (int) $r->seen,
                'raw' => $r->raw_answer !== null && AiLibrary::norm((string) $r->raw_answer) !== AiLibrary::norm((string) $r->answer) ? $r->raw_answer : null,
                'note' => $r->ai_note, 'polished' => (bool) $r->polished,
                'unit' => $r->unit ? ($units[$r->unit] ?? $r->unit) : null,
                'qby' => $r->source_question_id ? ($qa[$r->source_question_id] ?? null) : null,
                'conflict' => $r->conflict_with && isset($byId[$r->conflict_with]) ? ['id' => (int) $r->conflict_with, 'title' => $byId[$r->conflict_with]->title, 'answer' => $byId[$r->conflict_with]->answer] : null,
            ])->values(),
            'pending' => $rows->where('status', 'pending')->count(),
            'autoAfter' => AiAssistant::AUTO_AFTER,
            'polishing' => $toPolish,
            'ai' => [
                'enabled' => AiAssistant::enabled(), 'key' => $key, 'model' => AiAssistant::model(), 'models' => AiAssistant::models(), 'provider' => AiAssistant::provider(), 'admin' => url('/chat/ai-admin'),
                'month' => round(AiAssistant::monthSpend(), 4),
                'error' => $key ? AiAssistant::lastError() : null,
                'calls' => (int) DB::table('gm_ai_usage')->where('created_at', '>=', now()->startOfMonth())->count(),
                'stats' => [
                    'suggested' => (int) DB::table('gm_chat_messages')->where('author_kind', 'ai')->where('created_at', '>=', now()->subDays(30))->whereIn('status', ['suggested', 'used', 'dismissed'])->count(),
                    'used' => (int) DB::table('gm_chat_messages')->where('author_kind', 'ai')->where('status', 'used')->where('created_at', '>=', now()->subDays(30))->count(),
                    'dismissed' => (int) DB::table('gm_chat_messages')->where('author_kind', 'ai')->where('status', 'dismissed')->where('created_at', '>=', now()->subDays(30))->count(),
                ],
            ],
        ])->header('Cache-Control', 'no-store');
    }

    public function save(Request $request)
    {
        $a = $this->teacher($request);
        $d = $request->validate([
            'id' => ['nullable', 'integer'],
            'kind' => ['required', 'in:' . implode(',', array_keys(self::KINDS))],
            'title' => ['required', 'string', 'max:190'],
            'question' => ['nullable', 'string', 'max:3000'],
            'answer' => ['required', 'string', 'max:3000'],
            'tags' => ['nullable', 'string', 'max:500'],
            'status' => ['required', 'in:active,pending,off'],
        ], ['title.required' => 'სათაური სავალდებულოა.', 'answer.required' => 'პასუხი სავალდებულოა.']);
        $me = (int) $a->user->id;
        $row = ['kind' => $d['kind'], 'title' => trim($d['title']), 'question' => trim((string) ($d['question'] ?? '')) ?: null, 'answer' => trim($d['answer']),
            'tags' => trim((string) ($d['tags'] ?? '')) ?: null, 'status' => $d['status'], 'updated_by' => $me, 'updated_at' => now()];
        if (!empty($d['id'])) {
            // 2026-12-14: პასუხის ტექსტი შეიცვალა → ეს უკვე სხვა პასუხია, გაგზავნების მთვლელი თავიდან იწყება
            $was = DB::table('gm_ai_library')->where('id', $d['id'])->value('answer');
            if ($was !== null && AiLibrary::norm((string) $was) !== AiLibrary::norm($row['answer'])) {
                $row['same_count'] = 0;
            }
            abort_unless(DB::table('gm_ai_library')->where('id', $d['id'])->update($row) || DB::table('gm_ai_library')->where('id', $d['id'])->exists(), 404);
            $id = (int) $d['id'];
        } else {
            $id = DB::table('gm_ai_library')->insertGetId($row + ['created_by' => $me, 'created_at' => now(), 'source_message_id' => $request->integer('src') ?: null]);
        }
        AiLibrary::forget();
        return response()->json(['ok' => true, 'id' => $id]);
    }

    public function delete(Request $request, int $id)
    {
        $this->teacher($request);
        DB::table('gm_ai_library')->where('id', $id)->delete();
        AiLibrary::forget();
        return response()->json(['ok' => true]);
    }

    /** „შეამოწმე“: რა მოხდებოდა ასეთ კითხვაზე */
    public function test(Request $request)
    {
        $this->staff($request);
        $q = trim((string) $request->input('q', ''));
        abort_if($q === '', 422, 'ჩაწერე კითხვა.');
        $hits = AiLibrary::search($q, 6);
        $out = ['hits' => array_map(fn ($h) => ['id' => $h['id'], 'score' => $h['score'], 'title' => $h['row']->title], $hits), 'answer' => null, 'mode' => 'library'];
        if (AiAssistant::key() !== '' && AiAssistant::canTeach($request->user())) {
            $use = array_values(array_filter($hits, fn ($h) => $h['score'] >= AiAssistant::CONTEXT_MIN));
            $out['mode'] = 'ai';
            if ($use) {
                $r = AiAssistant::ask($q, [], $use, null, 'test');
                $out['answer'] = $r['answer'] ?? null;
                $out['cost'] = $r['cost'] ?? null;
                $out['error'] = $r === null;
            }
        } elseif ($hits && $hits[0]['score'] >= AiAssistant::LIBRARY_ONLY_MIN) {
            $out['answer'] = $hits[0]['row']->answer;
        }
        return response()->json($out);
    }

    /** ჩატის შეტყობინებიდან ჩანაწერის მომზადება: კითხვა = ბოლო თანამშრომლის ტექსტი ამ პასუხამდე */
    public function from(Request $request, int $id)
    {
        $a = $this->teacher($request);
        $m = DB::table('gm_chat_messages')->where('id', $id)->whereIn('status', ['sent', 'handed'])->first();
        abort_unless($m && $a->can($m->unit), 404);
        $q = $m->author_role === 'employee' ? $m : DB::table('gm_chat_messages')->where('unit', $m->unit)->where('id', '<', $m->id)
            ->where('author_role', 'employee')->where('status', 'sent')->whereNotNull('body')->orderByDesc('id')->first();
        $answer = $m->author_role === 'employee' ? '' : (string) $m->body;
        $question = (string) ($q->body ?? '');
        return response()->json(['question' => $question, 'answer' => $answer, 'title' => mb_substr(preg_replace('/\s+/u', ' ', $question ?: $answer), 0, 120), 'src' => (int) $m->id]);
    }

    /**
     * მფლობელის პასუხი ბიბლიოთეკის კითხვაზე:
     *  approve — „კი, ასეა“ (ჩაირთოს) | reject — „არა“ (წაიშალოს)
     *  replace — წინააღმდეგობისას „ახალი სწორია“: ძველ წესს პასუხი ეცვლება, ფორმულირება ემატება | keep — „ძველი სწორია“ | both — ორივე რჩება
     */
    public function resolve(Request $request, int $id)
    {
        $a = $this->teacher($request);
        $act = (string) $request->input('action');
        abort_unless(in_array($act, ['approve', 'raw', 'reject', 'replace', 'keep', 'both'], true), 422);
        $r = DB::table('gm_ai_library')->where('id', $id)->first();
        abort_unless($r, 404, 'ჩანაწერი ვერ მოიძებნა.');
        $me = (int) $a->user->id;
        if ($act === 'reject' || $act === 'keep') {
            if ($act === 'keep' && $r->conflict_with) {
                DB::table('gm_ai_library')->where('id', $r->conflict_with)->update(['seen' => DB::raw('seen + 1'), 'updated_by' => $me, 'updated_at' => now()]);
            }
            DB::table('gm_ai_library')->where('id', $id)->delete();
        } elseif ($act === 'replace' && $r->conflict_with && ($old = DB::table('gm_ai_library')->where('id', $r->conflict_with)->first())) {
            $qs = trim((string) $old->question);
            foreach (preg_split('/\R/u', (string) $r->question) as $line) {
                $line = trim($line);
                if ($line !== '' && !str_contains(AiLibrary::norm($qs), AiLibrary::norm($line))) {
                    $qs .= ($qs === '' ? '' : "\n") . $line;
                }
            }
            DB::table('gm_ai_library')->where('id', $old->id)->update(['answer' => $r->answer, 'question' => mb_substr($qs, 0, 3000), 'status' => 'active', 'updated_by' => $me, 'updated_at' => now()]);
            DB::table('gm_ai_library')->where('id', $id)->delete();
        } elseif ($act === 'raw') {
            // „ჩემი ორიგინალი დარჩეს“ — AI-ის გასწორების გარეშე
            DB::table('gm_ai_library')->where('id', $id)->update(['status' => 'active', 'answer' => $r->raw_answer ?? $r->answer, 'conflict_with' => null, 'updated_by' => $me, 'updated_at' => now()]);
        } else {
            DB::table('gm_ai_library')->where('id', $id)->update(['status' => 'active', 'conflict_with' => null, 'updated_by' => $me, 'updated_at' => now()]);
        }
        AiLibrary::forget();
        return response()->json(['ok' => true]);
    }

    /** ჩატის ისტორიიდან შევსება (უკვე ნასწავლ კითხვებს მეორედ არ იღებს) */
    public function learn(Request $request)
    {
        $this->teacher($request);
        @set_time_limit(300);
        $days = max(1, min(90, (int) $request->input('days', 30)));
        $ai = AiAssistant::key() !== '';
        $st = AiLearner::backfill($days, $ai, $ai ? 60 : 0);
        return response()->json(['ok' => true, 'more' => !empty($st['more']), 'new' => (int) ($st['new'] ?? 0), 'conflict' => (int) ($st['conflict'] ?? 0),
            'confirm' => (int) ($st['confirm'] ?? 0) + (int) ($st['same'] ?? 0), 'skip' => (int) ($st['skip'] ?? 0)]);
    }

    /**
     * AI-ის გასაღები: მფლობელი თვითონ წერს ბიბლიოთეკის გვერდზე. ინახება სერვერზე (storage/app/gm-ai/key, მხოლოდ სერვერი კითხულობს)
     * და აღარასოდეს ჩანს — არც გვერდზე, არც პასუხში. შენახვამდე მოწმდება ერთი პატარა მიმართვით.
     */
    public function key(Request $request)
    {
        $this->teacher($request);
        if ($request->boolean('remove')) {
            @unlink(AiAssistant::dir() . '/key');
            @unlink(AiAssistant::dir() . '/openai.key');
            return response()->json(['ok' => true, 'key' => AiAssistant::key() !== '']);
        }
        $key = trim((string) $request->input('key', ''));
        // 2026-12-16: ერთი გასაღები ყველაფრისთვის — OpenAI (sk-…). ძველი Anthropic-ის (sk-ant-…) ჯერ კიდევ მიიღება.
        if (!str_starts_with($key, 'sk-ant-')) {
            abort_unless(preg_match('/^sk-[A-Za-z0-9_\-]{20,300}$/', $key), 422, 'OpenAI-ის გასაღები ასე იწყება: sk-… — შეამოწმე, მთლიანად ჩაკოპირდა თუ არა.');
            try {
                $res = \Illuminate\Support\Facades\Http::withToken($key)->timeout(15)->connectTimeout(5)->acceptJson()->get('https://api.openai.com/v1/models');
            } catch (\Throwable $e) {
                abort(422, 'OpenAI-თან კავშირი ვერ დამყარდა. სცადე ცოტა ხანში.');
            }
            abort_if($res->status() === 401, 422, 'გასაღები არასწორია ან გაუქმებულია.');
            abort_unless($res->successful(), 422, 'OpenAI-მ უარი თქვა (კოდი ' . $res->status() . ').');
            @mkdir(AiAssistant::dir(), 0770, true);
            $f = AiAssistant::dir() . '/openai.key';
            file_put_contents($f, $key, LOCK_EX);
            @chmod($f, 0600);
            @unlink(AiAssistant::dir() . '/key');   // ძველი Anthropic-ის გასაღები აღარ გამოიყენება — ყველაფერი ერთზე
            AiAssistant::resume();
            return response()->json(['ok' => true, 'key' => true]);
        }
        $t0 = microtime(true);
        try {
            $res = \Illuminate\Support\Facades\Http::withHeaders(['x-api-key' => $key, 'anthropic-version' => '2023-06-01'])->timeout(AiAssistant::TIMEOUT)->connectTimeout(AiAssistant::CONNECT)->acceptJson()
                ->post('https://api.anthropic.com/v1/messages', ['model' => AiAssistant::model(), 'max_tokens' => 5,
                    'messages' => [['role' => 'user', 'content' => 'გამარჯობა']]]);
        } catch (\Throwable $e) {
            abort(422, 'Anthropic-თან კავშირი ვერ დამყარდა. სცადე ცოტა ხანში.');
        }
        if (!$res->successful()) {
            $st = $res->status();
            $msg = $st === 401 ? 'გასაღები არასწორია ან გაუქმებულია.' : ($st === 400 && str_contains((string) $res->body(), 'credit') ? 'გასაღები სწორია, მაგრამ ანგარიშზე თანხა არ არის (Billing → Buy credits).' : 'Anthropic-მა უარი თქვა (კოდი ' . $st . ').');
            abort(422, $msg);
        }
        $j = $res->json() ?: [];
        [$ri, $ro] = AiAssistant::rate(AiAssistant::model());
        DB::table('gm_ai_usage')->insert(['purpose' => 'test', 'model' => AiAssistant::model(), 'input_tokens' => (int) ($j['usage']['input_tokens'] ?? 0),
            'output_tokens' => (int) ($j['usage']['output_tokens'] ?? 0), 'cost_usd' => round(((int) ($j['usage']['input_tokens'] ?? 0) * $ri + (int) ($j['usage']['output_tokens'] ?? 0) * $ro) / 1e6, 6),
            'ms' => (int) ((microtime(true) - $t0) * 1000), 'ok' => true, 'created_at' => now()]);
        @mkdir(AiAssistant::dir(), 0770, true);
        $f = AiAssistant::dir() . '/key';
        file_put_contents($f, $key, LOCK_EX);
        @chmod($f, 0600);
        AiAssistant::resume();   // ახალი გასაღები — ძველი შეცდომების პაუზა აღარ მოქმედებს
        return response()->json(['ok' => true, 'key' => true]);
    }

    public function settings(Request $request)
    {
        $this->teacher($request);
        if ($request->has('enabled')) {
            AiAssistant::setEnabled($request->boolean('enabled'));
        }
        if ($request->filled('model')) {
            AiAssistant::setModel((string) $request->input('model'));
        }
        AiAssistant::resume();   // პარამეტრი შეიცვალა — ვცდით თავიდან
        return response()->json(['ok' => true, 'enabled' => AiAssistant::enabled(), 'model' => AiAssistant::model()]);
    }
}
