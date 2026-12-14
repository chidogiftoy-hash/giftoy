<?php

namespace App\Services\Chat;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

/**
 * 2026-12-14: ბიბლიოთეკა თავად ივსება მიმოწერიდან.
 * ყოველ ტექსტურ პასუხზე ჩატში (ადმინის ან თანამშრომლის) ვეძებთ, რომელ კითხვას პასუხობს (იმავე ჩატში, ბოლო 12 საათში,
 * სხვა ადამიანის კითხვა). კითხვა-პასუხი ბიბლიოთეკაში „დასადასტურებლად“ ჯდება; მფლობელი პასუხობს „კი, ასეა“ / „არა“.
 *  - თუ ბიბლიოთეკაში იგივე წესი უკვე წერია და პასუხიც იგივეა — ახალი არ იქმნება, წესს „დადასტურება“ ემატება;
 *  - თუ წერია, მაგრამ პასუხი სხვაა — იქმნება „წინააღმდეგობა“ და მფლობელს ეკითხება, რომელია სწორი;
 *  - AI-ის გასაღების არსებობისას Claude ჯერ ამოწმებს, ზოგადი წესია თუ ერთჯერადი შემთხვევა, და აკეთებს მოკლე, სუფთა ჩანაწერს.
 */
class AiLearner
{
    private const WINDOW_H = 12;
    private const Q_WORDS = ['როგორ', 'რატომ', 'სად', 'როდის', 'ვინ', 'რამდენ', 'შეიძლება', 'შემიძლია', 'გვაქვს', 'გაქვთ', 'გვქონდა', 'ხომ', 'რომელ', 'ვის ', 'რისი',
        'ვქნა', 'ვქნათ', 'მოვიქცე', 'მოვიქცეთ', 'უნდა თუ', 'თუ არა', 'რა ვუთხრა', 'რას ვუშვრებით', 'რა ხდება', 'რა არის', 'რა ღირს', 'ფასი'];

    public static function isQuestion(string $t): bool
    {
        $t = mb_strtolower(trim($t));
        if (mb_strlen($t) < 12 || count(AiLibrary::words($t)) < 3) {
            return false;
        }
        if (str_contains($t, '?')) {
            return true;
        }
        // სიტყვის დასაწყისით (არა შუაში: „შეფუთვის“ ≠ „ვის“)
        $p = ' ' . AiLibrary::norm($t) . ' ';
        foreach (self::Q_WORDS as $w) {
            if (str_contains($p, ' ' . $w)) {
                return true;
            }
        }
        return false;
    }

    /** ობიექტის ჩატის ჩვეულებრივი შეტყობინება (არა ჯგუფი, არა „ყველა ობიექტზე“ და არა მისი ასლი) */
    public static function learnable(object $m): bool
    {
        return (bool) preg_match('/^s\d+$/', (string) $m->unit)
            && !ChatPresence::is($m)
            && empty($m->demand_id)   // მოთხოვნადი პროდუქტის ჩანაწერი არც კითხვაა და არც პასუხი
            && !($m->source_ref !== null && str_contains((string) $m->source_ref, 'broadcast'));
    }

    public static function isAnswer(string $t): bool
    {
        return mb_strlen(trim($t)) >= 15 && count(AiLibrary::words($t)) >= 3;
    }

    /** ახალი შეტყობინების შემდეგ (გაგზავნის პასუხის მერე ეშვება) */
    public static function learnFrom(int $messageId, bool $useAi = true): ?string
    {
        $m = DB::table('gm_chat_messages')->where('id', $messageId)->first();
        if (!$m || $m->author_kind !== 'human' || $m->status !== 'sent' || !self::isAnswer((string) $m->body) || self::isQuestion((string) $m->body)) {
            return null;
        }
        // 2026-12-13: სწავლა მხოლოდ ობიექტების ჩატებიდან. დახურული ჯგუფი (g…) პირადია, „ყველა ობიექტზე“ (all) და მისი
        // ასლები ობიექტებში განცხადებაა და არა ვინმეს კითხვის პასუხი.
        if (!self::learnable($m)) {
            return null;
        }
        $from = date('Y-m-d H:i:s', strtotime($m->created_at) - self::WINDOW_H * 3600);
        $prev = DB::table('gm_chat_messages')->where('unit', $m->unit)->where('id', '<', $m->id)->where('created_at', '>=', $from)
            ->where('status', 'sent')->orderByDesc('id')->limit(8)->get();
        $q = null;
        foreach ($prev as $p) {
            if ($p->author_kind !== 'human' || (int) $p->author_id === (int) $m->author_id || $p->body === null || !self::learnable($p)) {
                continue;
            }
            if (self::isQuestion((string) $p->body)) {
                $q = $p;
                break;
            }
        }
        if (!$q || DB::table('gm_ai_library')->where('source_question_id', $q->id)->exists()) {
            return null;
        }
        // 2026-12-14: რაზეც AI-მ ერთხელ თქვა „ერთჯერადი შემთხვევაა“ — მეორედ აღარ ვეკითხებით (ფული ორჯერ არ იხარჯება)
        $sk = 'gm-ai-skipq-' . $q->id;
        if ($useAi && \Illuminate\Support\Facades\Cache::has($sk)) {
            return null;
        }
        $r = self::candidate($q, $m, $useAi);
        if ($r === 'skip:ai') {
            \Illuminate\Support\Facades\Cache::put($sk, 1, 60 * 86400);
        }
        return $r;
    }

    /** კითხვა-პასუხის წყვილი → ბიბლიოთეკა (დადასტურება / ახალი / წინააღმდეგობა) */
    public static function candidate(object $q, object $a, bool $useAi = true): string
    {
        $question = trim((string) $q->body);
        $answer = trim((string) $a->body);
        $kind = 'other';
        $title = mb_substr(preg_replace('/\s+/u', ' ', $question), 0, 120);
        $raw = $answer;
        $polished = false;
        if ($useAi && AiAssistant::key() !== '' && AiAssistant::enabled()) {
            $d = self::distill($question, $answer, $a->id);
            if ($d === false) {
                return 'skip:ai';          // ერთჯერადი/პირადი შემთხვევაა, წესი არ არის
            }
            if (is_array($d)) {
                [$kind, $title, $answer] = [$d['kind'], $d['title'], $d['answer']];
                $polished = true;
                if ($d['question'] !== '' && AiLibrary::norm($d['question']) !== AiLibrary::norm($question)) {
                    $question = $d['question'] . "\n" . $question;
                }
            }
        }
        $base = ['origin' => 'chat', 'unit' => $q->unit, 'source_question_id' => $q->id, 'source_message_id' => $a->id,
            'created_by' => $a->author_id, 'updated_at' => now(), 'raw_answer' => $polished ? $raw : null, 'polished' => $polished];
        // უკვე არსებული წესი
        $act = AiLibrary::search($question, 1, 'active');
        if ($act && $act[0]['score'] >= 0.5) {
            $e = $act[0]['row'];
            if (AiLibrary::sameAnswer((string) $e->answer, $answer) || AiLibrary::sameAnswer((string) $e->answer, $raw)) {
                DB::table('gm_ai_library')->where('id', $e->id)->update(['seen' => DB::raw('seen + 1'), 'same_count' => DB::raw('same_count + 1'), 'last_used_at' => now()]);
                AiLibrary::forget();
                return 'confirm:' . $e->id;   // ხელით დაწერილი იგივე პასუხიც გაგზავნად ითვლება
            }
            // იგივე წინააღმდეგობა უკვე ელოდება პასუხს — მეორედ არ ვეკითხებით
            foreach (DB::table('gm_ai_library')->where('status', 'pending')->where('conflict_with', $e->id)->get(['id', 'answer', 'raw_answer']) as $p) {
                if (AiLibrary::sameAnswer((string) ($p->raw_answer ?? $p->answer), $raw) || AiLibrary::sameAnswer((string) $p->answer, $answer)) {
                    DB::table('gm_ai_library')->where('id', $p->id)->update(['seen' => DB::raw('seen + 1')]);
                    return 'same:' . $p->id;
                }
            }
            DB::table('gm_ai_library')->insert($base + ['kind' => $e->kind, 'title' => $e->title, 'question' => $question, 'answer' => $answer,
                'status' => 'pending', 'conflict_with' => $e->id, 'same_count' => 1, 'created_at' => now()]);
            AiLibrary::forget();
            return 'conflict:' . $e->id;
        }
        // იგივე უკვე ელოდება დადასტურებას
        $pen = AiLibrary::search($question, 1, 'pending');
        if ($pen && $pen[0]['score'] >= 0.7 && AiLibrary::sameAnswer((string) $pen[0]['row']->answer, $answer)) {
            DB::table('gm_ai_library')->where('id', $pen[0]['id'])->update(['seen' => DB::raw('seen + 1'), 'same_count' => DB::raw('same_count + 1')]);
            AiLibrary::forget();
            return 'same:' . $pen[0]['id'];
        }
        $id = DB::table('gm_ai_library')->insertGetId($base + ['kind' => $kind, 'title' => $title, 'question' => $question, 'answer' => $answer,
            'status' => 'pending', 'same_count' => 1, 'created_at' => now()]);   // ხელით დაწერილი პასუხი = 1-ელი გაგზავნა
        AiLibrary::forget();
        return 'new:' . $id;
    }

    /**
     * დასადასტურებელი ჩანაწერების გასწორება AI-ით (გასაღების ჩაწერის შემდეგ — ძველებიც): ორთოგრაფია, გრამატიკა, მკაფიო აზრი.
     * ორიგინალი raw_answer-ში რჩება, მფლობელი ირჩევს.
     */
    public static function polishPending(int $limit = 8): int
    {
        if (AiAssistant::key() === '' || !AiAssistant::enabled() || AiAssistant::paused()) {
            return 0;
        }
        // ერთ დროს მხოლოდ ერთი გასწორება: ბიბლიოთეკის გვერდის ხშირი გახსნა ერთსა და იმავე ჩანაწერებს ორჯერ არ უნდა აგზავნიდეს
        $lock = \Illuminate\Support\Facades\Cache::lock('gm-ai-polish', 150);
        if (!$lock->get()) {
            return 0;
        }
        $n = 0;
        try {
            foreach (DB::table('gm_ai_library')->where('status', 'pending')->where('polished', false)->orderBy('id')->limit($limit)->get() as $r) {
                if (AiAssistant::paused()) {
                    break;   // ზედიზედ შეცდომები — ვჩერდებით, დანარჩენი შემდეგ ჯერზე
                }
                // ერთ ჩანაწერზე მაქს. 3 ცდა 6 საათში: AI რომ გაუგებარ პასუხს აბრუნებდეს, ფული უსასრულოდ არ დაიხარჯოს —
                // ამის შემდეგ ჩანაწერი ორიგინალი ტექსტით რჩება დასადასტურებლად
                $tk = 'gm-ai-polish-try-' . $r->id;
                $tries = (int) \Illuminate\Support\Facades\Cache::get($tk, 0);
                if ($tries >= 3) {
                    $n += DB::table('gm_ai_library')->where('id', $r->id)->where('status', 'pending')->where('polished', false)
                        ->update(['polished' => true, 'ai_note' => 'AI-მ ვერ გაასწორა — ტექსტი ორიგინალია', 'updated_at' => now()]);
                    continue;
                }
                \Illuminate\Support\Facades\Cache::put($tk, $tries + 1, 21600);
                $d = self::distill((string) $r->question, (string) $r->answer, (int) ($r->source_message_id ?: 0));
                if ($d === null) {
                    continue;   // კავშირის შეცდომა ან გაუგებარი პასუხი — შემდეგ ჯერზე
                }
                $up = ['polished' => true, 'updated_at' => now()];
                if ($d === false) {
                    $up['ai_note'] = 'AI-ს აზრით ერთჯერადი შემთხვევაა, არა წესი';
                } else {
                    $up += ['raw_answer' => $r->raw_answer ?? $r->answer, 'answer' => $d['answer'], 'kind' => $r->conflict_with ? $r->kind : $d['kind']];
                    if (!$r->conflict_with && $r->origin !== 'manual') {
                        $up['title'] = $d['title'];
                    }
                }
                // მხოლოდ თუ ამასობაში მფლობელმა არ უპასუხა (დაადასტურა/უარყო/შეცვალა)
                $n += DB::table('gm_ai_library')->where('id', $r->id)->where('status', 'pending')->where('polished', false)->update($up);
            }
        } finally {
            try {
                $lock->release();
            } catch (\Throwable $e) {
            }
        }
        AiLibrary::forget();
        return $n;
    }

    /** ისტორიიდან შევსება (მფლობელის ღილაკით ან ჩართვისას) */
    public static function backfill(int $days = 30, bool $useAi = false, int $budget = 0): array
    {
        $st = [];
        $t0 = microtime(true);
        $ids = DB::table('gm_chat_messages')->where('author_kind', 'human')->where('status', 'sent')->whereNotNull('body')
            ->where('unit', 'like', 's%')   // მხოლოდ ობიექტების ჩატები
            ->where('created_at', '>=', now()->subDays($days))->orderBy('id')->pluck('id');
        foreach ($ids as $id) {
            // 2026-12-14: დროის ლიმიტი — გრძელი მოთხოვნა ეკრანზე შეცდომით აღარ მთავრდება; დანარჩენი შემდეგ დაჭერაზე გრძელდება
            if ($budget > 0 && microtime(true) - $t0 > $budget) {
                $st['more'] = 1;
                break;
            }
            $r = self::learnFrom((int) $id, $useAi);
            if ($r !== null) {
                $k = explode(':', $r)[0];
                $st[$k] = ($st[$k] ?? 0) + 1;
            }
        }
        return $st;
    }

    /**
     * Claude: ზოგადი წესია? თუ კი — მოკლე, სუფთა ჩანაწერი. false = ერთჯერადი შემთხვევა, null = ვერ შემოწმდა (ჩაიწეროს ნედლად).
     */
    private static function distill(string $q, string $a, int $messageId)
    {
        $key = AiAssistant::key();
        $model = AiAssistant::model();
        $system = "შენ ეხმარები GIFTOY-ს (სათამაშოების მაღაზიების ქსელი) შიდა ბიბლიოთეკის შევსებაში. მოგეცემა კითხვა და პასუხი ფილიალების შიდა ჩატიდან.\n"
            . "გადაწყვიტე: ეს ზოგადი, განმეორებადი წესია/ცოდნაა (როგორ ვაკეთებთ რამეს, რა წესით, სად ვნახოთ), თუ ერთჯერადი/პირადი შემთხვევა (კონკრეტული შეკვეთა, დღევანდელი გეგმა, ვინმეს პირადი საკითხი, მისალმება, დადასტურება).\n"
            . "პასუხი ჩატში სწრაფადაა დაწერილი და შეიძლება ჰქონდეს ორთოგრაფიული, გრამატიკული და პუნქტუაციის შეცდომები. გაასწორე: სწორი, მკაფიო, თავაზიანი ქართული, 1–3 წინადადება. აზრი არ შეცვალო, ახალი ფაქტი, თანხა ან პირობა არ დაამატო, არაფერი არ გამოტოვო რაც მნიშვნელოვანია.\n"
            . "უპასუხე მხოლოდ JSON-ით: {\"keep\":true|false,\"kind\":\"rule|product|price|exchange|other\",\"title\":\"მოკლე სათაური\",\"question\":\"ზოგადი ფორმულირება\",\"answer\":\"გასწორებული პასუხი, სახელების და თარიღების გარეშე\"}\n"
            . "kind: rule — სამუშაო წესი; product — მარაგი/პროდუქტი; price — ფასი/ფასდაკლება; exchange — გაცვლა/დაბრუნება/გასწორება; other — სხვა.";
        $t0 = microtime(true);
        $in = $out = 0;
        $text = '';
        $c = AiAssistant::call(['model' => $model, 'max_tokens' => 400, 'system' => $system,
            'messages' => [['role' => 'user', 'content' => AiAssistant::mask("კითხვა:\n" . $q . "\n\nპასუხი:\n" . $a)]]], $key);
        if ($c['skip']) {
            return null;   // პაუზა ან დაკავებულია — ჩანაწერი ნედლად რჩება, გასწორება შემდეგ ჯერზე
        }
        $err = $c['ok'] ? null : mb_substr((string) $c['err'], 0, 250);
        if ($c['ok']) {
            foreach ((array) ($c['json']['content'] ?? []) as $part) {
                $text .= ($part['type'] ?? '') === 'text' ? $part['text'] : '';
            }
            $in = (int) ($c['json']['usage']['input_tokens'] ?? 0);
            $out = (int) ($c['json']['usage']['output_tokens'] ?? 0);
        }
        [$ri, $ro] = AiAssistant::RATES[$model];
        DB::table('gm_ai_usage')->insert(['message_id' => $messageId, 'purpose' => 'learn', 'model' => $model, 'input_tokens' => $in, 'output_tokens' => $out,
            'cost_usd' => round(($in * $ri + $out * $ro) / 1e6, 6), 'ms' => (int) ((microtime(true) - $t0) * 1000), 'ok' => $err === null, 'error' => $err, 'created_at' => now()]);
        if ($err !== null || !preg_match('/\{.*\}/su', $text, $mm)) {
            return null;
        }
        $d = json_decode($mm[0], true);
        if (!is_array($d)) {
            return null;
        }
        if (empty($d['keep'])) {
            return false;
        }
        $kind = in_array($d['kind'] ?? '', ['rule', 'product', 'price', 'exchange', 'other'], true) ? $d['kind'] : 'other';
        $answer = trim((string) ($d['answer'] ?? ''));
        return $answer === '' ? null : ['kind' => $kind, 'title' => mb_substr(trim((string) ($d['title'] ?? '')) ?: $q, 0, 120),
            'question' => trim((string) ($d['question'] ?? '')), 'answer' => mb_substr($answer, 0, 3000)];
    }
}
