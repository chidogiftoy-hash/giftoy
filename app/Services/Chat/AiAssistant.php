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

    public static function key(): string
    {
        $k = trim((string) env('GM_AI_KEY', ''));
        if ($k === '' && is_file(self::dir() . '/key')) {
            $k = trim((string) @file_get_contents(self::dir() . '/key'));
        }
        return $k;
    }

    public static function model(): string
    {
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
            $res = Http::withHeaders(['x-api-key' => $key, 'anthropic-version' => '2023-06-01'])
                ->timeout(self::TIMEOUT)->connectTimeout(self::CONNECT)->acceptJson()
                ->post('https://api.anthropic.com/v1/messages', $payload);
            $j = $res->json() ?: [];
            if (!$res->successful()) {
                $err = 'HTTP ' . $res->status() . ' ' . mb_substr((string) ($j['error']['message'] ?? ''), 0, 200);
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
    public static function suggestFor(int $messageId): ?int
    {
        if (!self::enabled()) {
            return null;
        }
        $m = DB::table('gm_chat_messages')->where('id', $messageId)->first();
        if (!$m || $m->author_kind !== 'human' || $m->author_role !== 'employee' || $m->status !== 'sent') {
            return null;
        }
        $body = trim((string) $m->body);
        if (mb_strlen($body) < 4 || !AiLibrary::words($body)) {
            return null;
        }
        if (DB::table('gm_chat_messages')->where('reply_to', $messageId)->where('author_kind', 'ai')->exists()) {
            return null;
        }
        $hits = AiLibrary::search($body, 6);
        $key = self::key();
        $meta = ['mode' => $key !== '' ? 'ai' : 'library'];
        if ($key !== '') {
            $use = array_values(array_filter($hits, fn ($h) => $h['score'] >= self::CONTEXT_MIN));
            if (!$use) {
                return null;   // ბიბლიოთეკაში ამ თემაზე არაფერია — AI-ს არ ვეკითხებით (ხარჯი არ არის)
            }
            $r = self::ask($body, self::context($m), $use, $messageId, 'suggest');
            if (!$r || $r['answer'] === '') {
                return null;
            }
            $answer = $r['answer'];
            $src = $r['src'] ?: [$use[0]['id']];
            $meta += ['model' => $r['model'], 'in' => $r['in'], 'out' => $r['out'], 'cost' => $r['cost'], 'score' => $use[0]['score']];
        } else {
            if (!$hits || $hits[0]['score'] < self::LIBRARY_ONLY_MIN) {
                return null;
            }
            $answer = (string) $hits[0]['row']->answer;
            $src = [$hits[0]['id']];
            $meta['score'] = $hits[0]['score'];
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
            . "3. წერე ქართულად, მოკლედ (1–3 წინადადება), თავაზიანად და მარტივად, ისე როგორც ხელმძღვანელი წერს ჩატში. მისალმება და ხელმოწერა არ არის საჭირო.\n"
            . "4. გაითვალისწინე ჩატის ბოლო შეტყობინებები — სიტუაცია.\n"
            . "5. პირველ ხაზზე დაწერე გამოყენებული ჩანაწერების ნომრები ასე: SRC: 3,7 — შემდეგ ხაზიდან პასუხი.\n\n"
            . "ბიბლიოთეკა:\n" . implode("\n\n", $lib);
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
        [$ri, $ro] = self::RATES[$model];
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
