<?php

namespace App\Services\Chat;

use App\Models\User;
use App\Services\GmFunctions;
use App\Services\Hr\HrDirectory;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

/**
 * 2026-12-14: შიდა ჩატის AI ასისტენტი.
 * თანამშრომლის ტექსტზე ამზადებს პასუხის შემოთავაზებას (status=suggested), რომელსაც მხოლოდ ადმინები ხედავენ;
 * ადმინი აგზავნის (მფლობელის სახელით + 🤖), ასწორებს ან უარყოფს. შესწორებული პასუხი ბიბლიოთეკაში „დასადასტურებლად“ ჯდება.
 *
 * ორი რეჟიმი:
 *  - გასაღების გარეშე: მხოლოდ ბიბლიოთეკა — ძალიან მსგავს კითხვაზე ჩანაწერის პასუხი სიტყვასიტყვით;
 *  - გასაღებით (storage/app/gm-ai/key ან .env GM_AI_KEY): Claude ბიბლიოთეკის და ჩატის ბოლო შეტყობინებების მიხედვით წერს პასუხს.
 *    გასაღებს მფლობელი თვითონ წერს სერვერზე; კოდი მას არსად აჩვენებს.
 */
class AiAssistant
{
    /** აშშ დოლარი 1 მლნ ტოკენზე [შემავალი, გამომავალი] — Anthropic-ის ფასები, 2026-12 */
    public const RATES = [
        'claude-haiku-5-5' => [0.10, 0.50],
        'claude-sonnet-5-5' => [2.0, 10.0],
        'claude-opus-5-5' => [4.0, 20.0],
    ];
    public const LIBRARY_ONLY_MIN = 0.55;   // გასაღების გარეშე: ამ ქულიდან ვთავაზობთ ჩანაწერს
    public const CONTEXT_MIN = 0.3;         // გასაღებით: ამაზე დაბალი ქულისას AI-ს არ ვეკითხებით (ხარჯი) და ჩანაწერს არ ვუგზავნით

    public static function dir(): string
    {
        return storage_path('app/gm-ai');
    }

    /** Anthropic-ის (ძველი) გასაღები, თუ ჯერ კიდევ წერია */
    public static function anthropicKey(): string
    {
        $k = trim((string) env('GM_AI_KEY', ''));
        if ($k === '' && is_file(self::dir() . '/key')) {
            $k = trim((string) @file_get_contents(self::dir() . '/key'));
        }
        return $k;
    }

    /**
     * 2026-12-16: ერთი გასაღები ყველაფრისთვის. თუ Anthropic-ის გასაღები არ წერია, შიდა ჩატის AI-ც
     * საერთო OpenAI გასაღებზე მუშაობს (App\Services\Ai\GmAi — „AI მართვა“).
     */
    public static function key(): string
    {
        $k = self::anthropicKey();
        return $k !== '' ? $k : \App\Services\Ai\GmAi::key();
    }

    public static function provider(): string
    {
        return self::anthropicKey() !== '' ? 'anthropic' : 'openai';
    }

    /** ფასი 1 მლნ ტოკენზე [შემავალი, გამომავალი] */
    public static function rate(string $model): array
    {
        return self::RATES[$model] ?? (\App\Services\Ai\GmAi::settings()['prices'][$model] ?? [1.0, 5.0]);
    }

    public static function models(): array
    {
        if (self::provider() === 'anthropic') {
            return array_keys(self::RATES);
        }
        return array_values(array_filter(array_keys(\App\Services\Ai\GmAi::settings()['prices']), fn ($m) => !str_contains($m, 'transcribe')));
    }

    public static function model(): string
    {
        if (self::provider() === 'openai') {
            return (string) \App\Services\Ai\GmAi::settings()['text_model'];
        }
        $m = trim((string) env('GM_AI_MODEL', ''));
        if ($m === '' && is_file(self::dir() . '/model')) {
            $m = trim((string) @file_get_contents(self::dir() . '/model'));
        }
        return isset(self::RATES[$m]) ? $m : 'claude-haiku-5-5';
    }

    public static function enabled(): bool
    {
        return !is_file(self::dir() . '/off');
    }

    public static function setEnabled(bool $on): void
    {
        @mkdir(self::dir(), 0770, true);
        $on ? @unlink(self::dir() . '/off') : @file_put_contents(self::dir() . '/off', date('c'));
    }

    public static function setModel(string $m): void
    {
        if (self::provider() === 'openai') {
            if (in_array($m, self::models(), true)) {
                \App\Services\Ai\GmAi::save(['text_model' => $m]);
            }
            return;
        }
        if (isset(self::RATES[$m])) {
            @mkdir(self::dir(), 0770, true);
            @file_put_contents(self::dir() . '/model', $m);
        }
    }

    /** ვისი სახელით იგზავნება AI-ის პასუხი (HR-ის დირექტორი, თუ არა — პირველი ადმინი) */
    public static function ownerId(): ?int
    {
        $d = (string) (HrDirectory::cached()['directorId'] ?? '');
        return preg_match('/^u(\d+)$/', $d, $m) ? (int) $m[1] : null;
    }

    /** ბიბლიოთეკის შევსება/დადასტურება — მხოლოდ მფლობელს */
    public static function canTeach(?User $u): bool
    {
        return $u && ((int) $u->id === self::ownerId() || GmFunctions::isDirector($u));
    }

    // ---- 2026-12-13: დაცვა — ნელმა ან გათიშულმა AI-მ საიტი არ უნდა შეანელოს ----
    const SLOTS = 2;          // ერთდროულად მაქს. ამდენი მიმართვა AI-ზე (PHP-ს სულ 20 პროცესი აქვს)
    const TIMEOUT = 15;       // წამი პასუხზე
    const CONNECT = 5;        // წამი დაკავშირებაზე
    const FAILS = 3;          // ამდენი ზედიზედ შეცდომის შემდეგ — პაუზა
    const PAUSE = 600;        // წამი

    /** ზედიზედ შეცდომების გამო AI დროებით შეჩერებულია? */
    public static function paused(): bool
    {
        return (int) Cache::get('gm-ai-fails', 0) >= self::FAILS;
    }

    public static function resume(): void
    {
        Cache::forget('gm-ai-fails');
    }

    /**
     * ერთი მიმართვა Anthropic-ზე. აბრუნებს ['ok','skip','err','json'].
     * skip=true: არ დარეკილა (პაუზაა ან ორივე ადგილი დაკავებულია) — ხარჯი და ლოდინი არ არის.
     */
    public static function call(array $payload, ?string $key = null): array
    {
        $key = $key ?? self::key();
        if ($key === '') {
            return ['ok' => false, 'skip' => true, 'err' => 'nokey', 'json' => []];
        }
        if (self::paused()) {
            return ['ok' => false, 'skip' => true, 'err' => 'paused', 'json' => []];
        }
        if (\App\Services\Ai\GmAi::overBudget()) {
            return ['ok' => false, 'skip' => true, 'err' => 'budget', 'json' => []];   // „AI მართვის“ ლიმიტი ამოიწურა
        }
        $lock = null;
        for ($i = 0; $i < self::SLOTS; $i++) {
            $l = Cache::lock('gm-ai-slot-' . $i, self::TIMEOUT + self::CONNECT + 5);
            if ($l->get()) {
                $lock = $l;
                break;
            }
        }
        if (!$lock) {
            return ['ok' => false, 'skip' => true, 'err' => 'busy', 'json' => []];
        }
        $err = null;
        $j = [];
        try {
            if (self::anthropicKey() === '') {
                // 2026-12-16: OpenAI Responses API — იგივე შეკითხვა, პასუხი Anthropic-ის ფორმით ბრუნდება (კოდი უცვლელია)
                $input = [];
                foreach ((array) ($payload['messages'] ?? []) as $m) {
                    $input[] = ['role' => $m['role'] ?? 'user', 'content' => is_string($m['content'] ?? null) ? $m['content'] : json_encode($m['content'] ?? '', JSON_UNESCAPED_UNICODE)];
                }
                $res = Http::withToken($key)->timeout(self::TIMEOUT + 15)->connectTimeout(self::CONNECT)->acceptJson()
                    ->post('https://api.openai.com/v1/responses', [
                        'model' => $payload['model'] ?? self::model(),
                        'instructions' => (string) ($payload['system'] ?? ''),
                        'input' => $input,
                        'max_output_tokens' => max(800, (int) ($payload['max_tokens'] ?? 500) * 3),   // მსჯელობის ტოკენებიც ითვლება
                    ]);
                $o = $res->json() ?: [];
                $txt = '';
                foreach ((array) ($o['output'] ?? []) as $item) {
                    foreach ((array) ($item['content'] ?? []) as $c) {
                        if (($c['type'] ?? '') === 'output_text') {
                            $txt .= (string) ($c['text'] ?? '');
                        }
                    }
                }
                $j = ['content' => [['type' => 'text', 'text' => $txt]], 'usage' => ['input_tokens' => (int) ($o['usage']['input_tokens'] ?? 0), 'output_tokens' => (int) ($o['usage']['output_tokens'] ?? 0)]];
                if (!$res->successful()) {
                    $err = 'HTTP ' . $res->status() . ' ' . mb_substr((string) ($o['error']['message'] ?? ''), 0, 200);
                }
            } else {
            $res = Http::withHeaders(['x-api-key' => $key, 'anthropic-version' => '2023-06-01'])
                ->timeout(self::TIMEOUT)->connectTimeout(self::CONNECT)->acceptJson()
                ->post('https://api.anthropic.com/v1/messages', $payload);
            $j = $res->json() ?: [];
            if (!$res->successful()) {
                $err = 'HTTP ' . $res->status() . ' ' . mb_substr((string) ($j['error']['message'] ?? ''), 0, 200);
            }
            }
        } catch (\Throwable $e) {
            $err = mb_substr($e->getMessage(), 0, 250);
        } finally {
            try {
                $lock->release();
            } catch (\Throwable $e) {
            }
        }
        if ($err === null) {
            Cache::forget('gm-ai-fails');
        } else {
            Cache::put('gm-ai-fails', (int) Cache::get('gm-ai-fails', 0) + 1, self::PAUSE);
        }
        return ['ok' => $err === null, 'skip' => false, 'err' => $err, 'json' => $j];
    }

    /** ბოლო მიმართვა ვერ შესრულდა? (ბიბლიოთეკის გვერდის წითელი წარწერისთვის) — ტექსტი ან null */
    public static function lastError(): ?array
    {
        $r = DB::table('gm_ai_usage')->orderByDesc('id')->first(['ok', 'error', 'created_at']);
        if (!$r || $r->ok || strtotime((string) $r->created_at) < time() - 86400) {
            return null;
        }
        $e = (string) $r->error;
        $why = str_contains($e, 'HTTP 401') ? 'გასაღები არასწორია ან გაუქმებულია'
            : (str_contains($e, 'credit') ? 'Anthropic-ის ანგარიშზე ბალანსი ამოიწურა'
            : (str_contains($e, 'HTTP 429') ? 'Anthropic-ის ლიმიტი ამოიწურა (ძალიან ხშირი მიმართვა)'
            : (str_contains($e, 'HTTP 404') ? 'არჩეული მოდელი ამ გასაღებით მიუწვდომელია'
            : (str_contains($e, 'HTTP 5') ? 'Anthropic-ის სერვისი დროებით არ მუშაობს'
            : (str_contains($e, 'HTTP ') ? 'Anthropic-მა მოთხოვნა არ მიიღო' : 'Anthropic-თან კავშირი ვერ დამყარდა ან პასუხი დაიგვიანა')))));
        return ['why' => $why, 'at' => date('c', strtotime((string) $r->created_at)), 'paused' => self::paused()];
    }

    public static function monthSpend(): float
    {
        return (float) DB::table('gm_ai_usage')->where('created_at', '>=', now()->startOfMonth())->sum('cost_usd');
    }

    /** თანამშრომლის შეტყობინებაზე შემოთავაზების მომზადება (პასუხის გაგზავნის შემდეგ ეშვება) */
    /** რამდენი უცვლელი გაგზავნის შემდეგ პასუხობს ჩატი თვითონ */
    public const AUTO_AFTER = 3;
    /** თვითონ გაგზავნისთვის კითხვა თითქმის სრულად უნდა ემთხვეოდეს ნასწავლს */
    public const AUTO_MIN = 0.8;

    /**
     * ბიბლიოთეკაში ძიება მონახაზისთვის: დადასტურებული + ჩატიდან ნასწავლი (დაუდასტურებელი).
     * წინააღმდეგობისას: მფლობელის დადასტურებული წესი იმარჯვებს (ახალი ვარიანტი ელოდება მის გადაწყვეტილებას);
     * ორ დაუდასტურებელს შორის — უფრო ახალი (შესწორებული).
     */
    public static function usable(string $body, int $limit = 6): array
    {
        $hits = AiLibrary::search($body, $limit + 4, 'usable');
        $byId = [];
        foreach ($hits as $h) {
            $byId[$h['id']] = $h;
        }
        $drop = [];
        foreach ($hits as $h) {
            $c = (int) ($h['row']->conflict_with ?? 0);
            if (!$c || $h['row']->status !== 'pending') {
                continue;
            }
            $old = $byId[$c] ?? null;
            $oldStatus = $old ? $old['row']->status : DB::table('gm_ai_library')->where('id', $c)->value('status');
            if ($oldStatus === 'active') {
                $drop[$h['id']] = true;
            } elseif ($old) {
                $drop[$c] = true;
            }
        }
        return array_slice(array_values(array_filter($hits, fn ($h) => empty($drop[$h['id']]))), 0, $limit);
    }

    /** შეუძლია თუ არა ჩატს ამ პასუხის თვითონ გაგზავნა ამ კითხვაზე */
    public static function autoOk(array $hit, string $body): bool
    {
        $r = $hit['row'];
        if ((int) ($r->same_count ?? 0) < self::AUTO_AFTER || !empty($r->auto_off) || $hit['score'] < self::AUTO_MIN) {
            return false;
        }
        if (count(AiLibrary::words($body)) < 2 || !AiLearner::isQuestion($body)) {
            return false;   // ერთსიტყვიანი ან არაკითხვა — ადამიანმა ნახოს
        }
        $q = trim((string) $r->question) !== '' ? (string) $r->question : (string) $r->title;
        return AiLibrary::cover($q, $body) >= 0.6;   // ნასწავლი კითხვაც უნდა „ჯდებოდეს“ ამაში, არა მხოლოდ პირიქით
    }

    private static function autoSend(object $m, array $hit): ?int
    {
        $r = $hit['row'];
        $id = DB::transaction(function () use ($m, $hit, $r) {
            // ერთ კითხვას ერთი პასუხი (ორი ერთდროული მოთხოვნა)
            if (DB::table('gm_chat_messages')->where('reply_to', $m->id)->where('author_kind', 'ai')->lockForUpdate()->exists()) {
                return null;
            }
            $n = (int) ($r->auto_count ?? 0) + 1;
            $id = DB::table('gm_chat_messages')->insertGetId([
                'unit' => $m->unit, 'author_id' => null, 'author_kind' => 'ai', 'author_role' => 'admin',
                'on_behalf_id' => self::ownerId(), 'body' => mb_substr((string) $r->answer, 0, 2000), 'status' => 'sent',
                'reply_to' => $m->id, 'source_ref' => json_encode([$hit['id']]),
                'ai_meta' => json_encode(['mode' => 'auto', 'auto' => true, 'n' => $n, 'score' => $hit['score'], 'same' => (int) $r->same_count], JSON_UNESCAPED_UNICODE),
                'created_at' => now(), 'updated_at' => now(),
            ]);
            DB::table('gm_ai_library')->where('id', $hit['id'])->update(['auto_count' => DB::raw('auto_count + 1'), 'uses' => DB::raw('uses + 1'), 'last_used_at' => now()]);
            return $id;
        });
        if ($id) {
            AiLibrary::forget();
            ChatPulse::bump();
        }
        return $id;
    }

    public static function suggestFor(int $messageId): ?int
    {
        if (!self::enabled()) {
            return null;
        }
        $m = DB::table('gm_chat_messages')->where('id', $messageId)->first();
        if (!$m || $m->author_kind !== 'human' || $m->author_role !== 'employee' || $m->status !== 'sent' || !empty($m->demand_id) || ChatPresence::is($m)) {
            return null;   // მოთხოვნადი პროდუქტის ჩანაწერს პასუხი არ სჭირდება
        }
        $body = trim((string) $m->body);
        if (mb_strlen($body) < 4 || !AiLibrary::words($body)) {
            return null;
        }
        if (DB::table('gm_chat_messages')->where('reply_to', $messageId)->where('author_kind', 'ai')->exists()) {
            return null;
        }
        $hits = self::usable($body);
        $key = self::key();
        $top = $hits[0] ?? null;
        // 1) პასუხი 3-ჯერ უცვლელად გაიგზავნა და კითხვა იგივეა → მე-4-ჯერ ჩატი თვითონ პასუხობს
        if ($top && self::autoOk($top, $body)) {
            return self::autoSend($m, $top);
        }
        $meta = ['mode' => 'library'];
        if ($top && $top['score'] >= self::LIBRARY_ONLY_MIN) {
            // 2) ბიბლიოთეკაში ამ კითხვაზე პასუხი დევს → სიტყვა-სიტყვით ის (AI-ს არ ვეკითხებით: ხარჯი არ არის და
            //    „იგივე პასუხი“ მართლა იგივეა — ასე ითვლება გაგზავნები)
            $answer = (string) $top['row']->answer;
            $src = [$top['id']];
            $meta += ['score' => $top['score'], 'same' => (int) ($top['row']->same_count ?? 0)];
        } elseif ($key !== '') {
            $use = array_values(array_filter($hits, fn ($h) => $h['score'] >= self::CONTEXT_MIN));
            if ($use) {
                // 3) მსგავსი წესები არის → AI მათგან აწყობს პასუხს
                $r = self::ask($body, self::context($m), $use, $messageId, 'suggest');
                if (!$r || $r['answer'] === '') {
                    return null;
                }
                $answer = $r['answer'];
                $src = $r['src'] ?: [$use[0]['id']];
                $meta = ['mode' => 'ai', 'model' => $r['model'], 'in' => $r['in'], 'out' => $r['out'], 'cost' => $r['cost'], 'score' => $use[0]['score']];
            } else {
                // 4) წესი არ არის → სავარაუდო პასუხი წითელი ნიშნით (მფლობელის გადაწყვეტილება, 2026-12-14). მხოლოდ კითხვაზე.
                if (!AiLearner::isQuestion($body)) {
                    return null;
                }
                $r = self::ask($body, self::context($m), [], $messageId, 'suggest-norule');
                if (!$r || $r['answer'] === '') {
                    return null;
                }
                $answer = $r['answer'];
                $src = [];
                $meta = ['mode' => 'ai', 'norule' => true, 'model' => $r['model'], 'in' => $r['in'], 'out' => $r['out'], 'cost' => $r['cost']];
            }
        } else {
            return null;   // გასაღების გარეშე ჩატი მხოლოდ ბიბლიოთეკის მზა პასუხს გთავაზობს
        }
        $sid = DB::table('gm_chat_messages')->insertGetId([
            'unit' => $m->unit, 'author_id' => null, 'author_kind' => 'ai', 'author_role' => 'admin',
            'on_behalf_id' => self::ownerId(), 'body' => mb_substr($answer, 0, 2000), 'status' => 'suggested',
            'reply_to' => $messageId, 'source_ref' => json_encode(array_values(array_unique($src))),
            'ai_meta' => json_encode($meta, JSON_UNESCAPED_UNICODE), 'created_at' => now(), 'updated_at' => now(),
        ]);
        ChatPulse::bump();   // ადმინისტრაციის ეკრანზე შემოთავაზება მაშინვე გამოჩნდეს
        return $sid;
    }

    /**
     * 2026-12-14: AI-სთან გაგზავნამდე ტელეფონის (5XX XX XX XX), პირადი (11 ციფრი) და ბარათის ნომრები იფარება.
     * ფასები და რაოდენობები (მოკლე რიცხვები) რჩება.
     */
    public static function mask(string $t): string
    {
        return (string) preg_replace('/(?<!\d)(?:(?:\+?995[\s\-]?)?5(?:[\s\-]?\d){8}|\d{11,}|(?:\d{4}[\s\-]){3}\d{4})(?!\d)/u', '[ნომერი]', $t);
    }

    /** ჩატის ბოლო რამდენიმე ტექსტი (სიტუაციის გასაგებად) */
    private static function context(object $m): array
    {
        $rows = DB::table('gm_chat_messages')->where('unit', $m->unit)->where('id', '<', $m->id)->where('status', 'sent')
            ->whereNotNull('body')->orderByDesc('id')->limit(6)->get(['author_role', 'author_kind', 'body', 'created_at']);
        $out = [];
        foreach ($rows->reverse() as $r) {
            $who = $r->author_kind === 'ai' ? 'ადმინი (🤖)' : ($r->author_role === 'employee' ? 'თანამშრომელი' : 'ადმინი');
            $out[] = $who . ': ' . mb_substr(preg_replace('/\s+/u', ' ', (string) $r->body), 0, 300);
        }
        return $out;
    }

    /**
     * Claude-სთან მიმართვა. აბრუნებს ['answer','src'=>[ids],'model','in','out','cost'] ან null.
     * პასუხი „NONE“ ნიშნავს: ბიბლიოთეკა საკმარისი არ არის — ადამიანმა უნდა უპასუხოს.
     */
    public static function ask(string $question, array $context, array $hits, ?int $messageId, string $purpose): ?array
    {
        $key = self::key();
        if ($key === '') {
            return null;
        }
        $model = self::model();
        $lib = [];
        foreach ($hits as $h) {
            $r = $h['row'];
            $lib[] = '[' . $h['id'] . '] ' . $r->title . "\n" . trim((string) $r->answer);
        }
        $system = "შენ ხარ GIFTOY-ს (სათამაშოების მაღაზიების ქსელი) შიდა ჩატის ასისტენტი. ფილიალის თანამშრომელი წერს კითხვას, შენ ამზადებ პასუხს ხელმძღვანელობის სახელით.\n"
            . "წესები:\n"
            . "1. უპასუხე მხოლოდ ქვემოთ მოცემული ბიბლიოთეკის ჩანაწერების მიხედვით. არ მოიგონო ფასი, მარაგი, თარიღი ან წესი.\n"
            . "2. თუ ჩანაწერები კითხვას პირდაპირ არ პასუხობს, ან საჭიროა კონკრეტულ შემთხვევაზე გადაწყვეტილება (თანხა, ნებართვა, გამონაკლისი), დაწერე მხოლოდ: NONE\n"
            . "3. წერე ქართულად, მოკლედ (1–3 წინადადება, ზედმეტი სიტყვის გარეშე, მაგრამ ამომწურავად: რა უნდა გააკეთოს თანამშრომელმა), თავაზიანად და მარტივად, ისე როგორც ხელმძღვანელი წერს ჩატში. მისალმება და ხელმოწერა არ არის საჭირო.\n"
            . "4. გაითვალისწინე ჩატის ბოლო შეტყობინებები — სიტუაცია.\n"
            . "5. პირველ ხაზზე დაწერე გამოყენებული ჩანაწერების ნომრები ასე: SRC: 3,7 — შემდეგ ხაზიდან პასუხი.\n\n"
            . "ბიბლიოთეკა:\n" . implode("\n\n", $lib);
        if (!$hits) {
            // წესი ბიბლიოთეკაში არ არის: სავარაუდო პასუხი, რომელსაც ადმინი აუცილებლად ამოწმებს (ეკრანზე წითელი ნიშნით)
            $system = "შენ ხარ GIFTOY-ს (სათამაშოების მაღაზიების ქსელი) შიდა ჩატის ასისტენტი. ფილიალის თანამშრომელი წერს კითხვას. "
                . "ამ თემაზე კომპანიის წესი ჯერ ჩაწერილი არ არის, ამიტომ ამზადებ მხოლოდ სავარაუდო პასუხის მონახაზს ხელმძღვანელისთვის — ის შეამოწმებს და გაგზავნის.\n\n"
                . "წესები:\n"
                . "1. არ მოიგონო ფასი, ნაშთი, თარიღი, თანხა, ხელფასი, შვებულების დღეები ან კომპანიის წესი. რაც არ იცი, იმის ადგილას დაწერე კვადრატულ ფრჩხილებში, რა არის ჩასაწერი, მაგ. [თანხა], [თარიღი].\n"
                . "2. დაწერე ის, რასაც გონიერი ხელმძღვანელი უპასუხებდა: მოკლედ (1–3 წინადადება), ქართულად, თავაზიანად, მისალმებისა და ხელმოწერის გარეშე.\n"
                . "3. თუ კითხვა ბუნდოვანია, მონახაზი იყოს ერთი დამაზუსტებელი კითხვა.\n"
                . "4. გაითვალისწინე ჩატის ბოლო შეტყობინებები — სიტუაცია.\n"
                . "5. პირველ ხაზზე დაწერე ზუსტად SRC: (მეტი არაფერი), შემდეგ ხაზიდან — პასუხი.";
        }
        $user = self::mask(($context ? "ჩატის ბოლო შეტყობინებები:\n" . implode("\n", $context) . "\n\n" : '') . "თანამშრომლის კითხვა:\n" . $question);
        $t0 = microtime(true);
        $in = $out = 0;
        $text = '';
        $c = self::call(['model' => $model, 'max_tokens' => 500, 'system' => $system, 'messages' => [['role' => 'user', 'content' => $user]]], $key);
        if ($c['skip']) {
            return null;   // პაუზა ან ორივე ადგილი დაკავებულია — არ ველოდებით, შემოთავაზება ამჯერად არ იქნება
        }
        $err = $c['err'];
        if ($c['ok']) {
            foreach ((array) ($c['json']['content'] ?? []) as $part) {
                if (($part['type'] ?? '') === 'text') {
                    $text .= $part['text'];
                }
            }
            $in = (int) ($c['json']['usage']['input_tokens'] ?? 0);
            $out = (int) ($c['json']['usage']['output_tokens'] ?? 0);
        }
        [$ri, $ro] = self::rate($model);
        $cost = round(($in * $ri + $out * $ro) / 1e6, 6);
        DB::table('gm_ai_usage')->insert([
            'message_id' => $messageId, 'purpose' => $purpose, 'model' => $model, 'input_tokens' => $in, 'output_tokens' => $out,
            'cost_usd' => $cost, 'ms' => (int) ((microtime(true) - $t0) * 1000), 'ok' => $err === null, 'error' => $err, 'created_at' => now(),
        ]);
        if ($err !== null) {
            return null;
        }
        $src = [];
        $text = trim($text);
        if (preg_match('/^SRC:\s*([\d,\s]*)\R?/u', $text, $mm)) {
            $src = array_values(array_filter(array_map('intval', preg_split('/[,\s]+/', $mm[1]))));
            $text = trim(mb_substr($text, mb_strlen($mm[0])));
        }
        $valid = array_column($hits, 'id');
        $src = array_values(array_intersect($src, $valid));
        if ($text === '' || preg_match('/^NONE\b/u', $text)) {
            $text = '';
        }
        return ['answer' => $text, 'src' => $src, 'model' => $model, 'in' => $in, 'out' => $out, 'cost' => $cost];
    }
}
