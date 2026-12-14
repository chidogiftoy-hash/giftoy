<?php

namespace App\Services\Chat;

use Illuminate\Support\Facades\DB;

/**
 * 2026-12-14: ბიბლიოთეკაში ძებნა ქართული ტექსტისთვის.
 * სიტყვა იჭრება პირველ 5 ასომდე (ბრუნვის/რიცხვის დაბოლოებები ერთ „ძირზე“ მოდის: სალარო/სალაროში/სალაროს),
 * იშვიათ ძირს მეტი წონა აქვს (idf). ქულა 0..1 — რა წილი დაიფარა კითხვის ძირებიდან.
 */
class AiLibrary
{
    private const STOP = ['და', 'რომ', 'არის', 'თუ', 'რა', 'ეს', 'ის', 'ან', 'კი', 'არ', 'არა', 'ხომ', 'უნდა', 'მე', 'შენ', 'ჩვენ',
        'აქ', 'იქ', 'რო', 'რამე', 'ერთი', 'ისე', 'ასე', 'მაგ', 'ეგ', 'ამ', 'იმ', 'ვერ', 'ნუ', 'კიდე', 'კიდევ', 'გთხოვთ', 'გამარჯობა',
        'მადლობა', 'ok', 'ოკ', 'და', 'რას', 'რისი', 'ხო', 'ხოლო', 'მაგრამ', 'ჰო', 'იყო', 'იქნება', 'ახლა', 'ეხლა'];

    public static function norm(string $s): string
    {
        $s = mb_strtolower($s);
        $s = preg_replace('/[^\p{L}\p{N}\s]+/u', ' ', $s);
        return trim(preg_replace('/\s+/u', ' ', $s));
    }

    /** @return string[] ძირები */
    public static function stems(string $s): array
    {
        $out = [];
        foreach (explode(' ', self::norm($s)) as $w) {
            if ($w === '' || in_array($w, self::STOP, true) || mb_strlen($w) < 3) {
                continue;
            }
            $out[mb_substr($w, 0, 5)] = true;
        }
        return array_keys($out);
    }

    /** სიტყვები (სტოპ-სიტყვების გარეშე, 3+ ასო) */
    public static function words(string $s): array
    {
        $out = [];
        foreach (explode(' ', self::norm($s)) as $w) {
            if ($w !== '' && !in_array($w, self::STOP, true) && mb_strlen($w) >= 3) {
                $out[$w] = true;
            }
        }
        return array_keys($out);
    }

    /**
     * ორი სიტყვა ერთი ძირისაა? ქართულში წინსართი და დაბოლოება იცვლება (გაცვლა / ვცვლი / შეცვალე),
     * ამიტომ ვეძებთ ყველაზე გრძელ საერთო ნაწილს: 1 — ზუსტი ძირი (პირველი 5 ასო), 0.8 — საერთო ნაწილი ≥ 60% და ≥ 3 ასო.
     */
    public static function same(string $a, string $b): float
    {
        if ($a === $b || mb_substr($a, 0, 5) === mb_substr($b, 0, 5)) {
            return 1.0;
        }
        $la = mb_strlen($a);
        $lb = mb_strlen($b);
        $need = max(3, (int) ceil(0.6 * min($la, $lb)));
        if (min($la, $lb) < $need) {
            return 0.0;
        }
        $short = $la <= $lb ? $a : $b;
        $long = $la <= $lb ? $b : $a;
        $ls = mb_strlen($short);
        for ($len = $ls; $len >= $need; $len--) {
            for ($i = 0; $i + $len <= $ls; $i++) {
                if (mb_strpos($long, mb_substr($short, $i, $len)) !== false) {
                    return 0.8;
                }
            }
        }
        return 0.0;
    }

    private static array $cache = [];

    public static function entries(string $status = 'active'): array
    {
        if (isset(self::$cache[$status])) {
            return self::$cache[$status];
        }
        $list = [];
        // 2026-12-14: 'usable' = დადასტურებული + ჯერ დაუდასტურებელი (ჩატიდან ნასწავლი). მონახაზს ადამიანი მაინც ამოწმებს,
        // ამიტომ ახალი პასუხი მეორე კითხვაზევე გამოდგება და მფლობელის დადასტურებას აღარ ელოდება.
        $sts = $status === 'usable' ? ['active', 'pending'] : [$status];
        $cols = ['id', 'kind', 'title', 'question', 'answer', 'tags', 'origin', 'conflict_with', 'status'];
        if (\Illuminate\Support\Facades\Schema::hasColumn('gm_ai_library', 'same_count')) {
            $cols = array_merge($cols, ['same_count', 'auto_count', 'auto_off']);
        }
        foreach (DB::table('gm_ai_library')->whereIn('status', $sts)->get($cols) as $r) {
            $list[] = ['row' => $r, 'words' => self::words($r->title . ' ' . $r->question . ' ' . $r->tags)];
        }
        return self::$cache[$status] = $list;
    }

    public static function forget(): void
    {
        self::$cache = [];
    }

    /** ორი პასუხი იგივეს ამბობს? (საერთო სიტყვების წილი მოკლე პასუხიდან) */
    public static function sameAnswer(string $a, string $b): bool
    {
        $wa = self::words($a);
        $wb = self::words($b);
        if (!$wa || !$wb) {
            return self::norm($a) === self::norm($b);
        }
        [$x, $y] = count($wa) <= count($wb) ? [$wa, $wb] : [$wb, $wa];
        $hit = 0;
        foreach ($x as $w) {
            foreach ($y as $v) {
                if (self::same($w, $v) > 0) {
                    $hit++;
                    break;
                }
            }
        }
        return $hit / count($x) >= 0.6;
    }

    /** @return array<int, array{id:int,score:float,row:object}> საუკეთესოდან; ქულა 0..1 — რა წილი დაიფარა კითხვის სიტყვებიდან */
    /** $a-ს შინაარსიანი სიტყვების რა წილი გვხვდება $b-ში (0..1) — „კითხვა მართლა იგივეა?“ შესამოწმებლად */
    public static function cover(string $a, string $b): float
    {
        $wa = self::words($a);
        $wb = self::words($b);
        if (!$wa || !$wb) {
            return 0.0;
        }
        $hit = 0;
        foreach ($wa as $w) {
            foreach ($wb as $x) {
                if (self::same($w, $x) >= 0.8) {
                    $hit++;
                    break;
                }
            }
        }
        return $hit / count($wa);
    }

    public static function search(string $text, int $limit = 6, string $status = 'active'): array
    {
        $q = self::words($text);
        $E = self::entries($status);
        if (!$q || !$E) {
            return [];
        }
        // თითო ჩანაწერში თითო სიტყვის საუკეთესო დამთხვევა
        $m = [];
        $df = array_fill_keys($q, 0);
        foreach ($E as $k => $e) {
            foreach ($q as $w) {
                $best = 0.0;
                foreach ($e['words'] as $x) {
                    $v = self::same($w, $x);
                    if ($v > $best) {
                        $best = $v;
                        if ($v >= 1.0) {
                            break;
                        }
                    }
                }
                if ($best > 0) {
                    $m[$k][$w] = $best;
                    $df[$w]++;
                }
            }
        }
        $n = count($E);
        $idf = fn ($w) => log(1 + $n / (1 + $df[$w])) + 0.2;   // იშვიათ სიტყვას მეტი წონა
        $total = 0.0;
        foreach ($q as $w) {
            $total += $idf($w);
        }
        $hits = [];
        foreach ($m as $k => $ws) {
            $sc = 0.0;
            foreach ($ws as $w => $v) {
                $sc += $v * $idf($w);
            }
            $hits[] = ['id' => (int) $E[$k]['row']->id, 'score' => round($sc / $total, 3), 'row' => $E[$k]['row']];
        }
        usort($hits, fn ($a, $b) => $b['score'] <=> $a['score']);
        return array_slice($hits, 0, $limit);
    }
}
