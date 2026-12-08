<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

final class CatalogTerms
{
    public static function words(string $value): array
    {
        preg_match_all('/[\p{L}\p{N}]+/u', mb_strtolower($value), $parts);
        return array_values(array_unique($parts[0]));
    }

    private static function vocabulary(): array
    {
        static $words;
        return $words ??= Cache::remember('catalog.intent.words.v1', 300, function () {
            $words = [];
            foreach (DB::table('products')->select('title')->cursor() as $row) {
                foreach (self::words((string) $row->title) as $word) {
                    if (preg_match('/^\p{Georgian}{3,}$/u', $word)) $words[$word] = true;
                }
            }
            return $words;
        });
    }

    public static function groups(string $query): array
    {
        $groups = [];
        foreach (self::words($query) as $raw) {
            $word = Demand::key($raw);
            $forms = [$raw, $word];
            if (preg_match('/^\p{Georgian}{3,}$/u', $word)) {
                $vocabulary = self::vocabulary();
                if (preg_match('/^(\p{Georgian}{3,}?)(?:ის|ს)$/u', $word, $parts)) {
                    foreach ([$parts[1].'ი', $parts[1]] as $lemma) {
                        if (isset($vocabulary[$lemma])) $forms[] = $lemma;
                    }
                }
                    // Only use an automatic spelling correction when one real catalog word fits.
                if (!isset($vocabulary[$word]) && count($forms) === 2) {
                        $chars = mb_str_split($word);
                        $candidates = [];
                        if (count($chars) >= 4 && count($chars) <= 24) {
                            foreach ($chars as $i => $char) {
                                for ($j = $i + 1; $j < min($i + 3, count($chars)); $j++) {
                                    $swap = $chars;
                                    [$swap[$i], $swap[$j]] = [$swap[$j], $swap[$i]];
                                    $candidate = implode('', $swap);
                                    if (isset($vocabulary[$candidate])) $candidates[$candidate] = true;
                                }
                            }
                        }
                        if (count($candidates) === 1) $forms[] = array_key_first($candidates);
                }
            }
            $groups[] = array_values(array_unique($forms));
        }
        return $groups;
    }
}
