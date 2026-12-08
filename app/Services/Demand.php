<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

final class Demand
{
    public static function key(string $value): string
    {
        $value = mb_strtolower(trim(preg_replace('/\s+/u', ' ', $value)));
        return strtr($value, [
            'tch'=>'ჩ','sh'=>'შ','ch'=>'ჩ','ts'=>'ც','dz'=>'ძ','zh'=>'ჟ','kh'=>'ხ','gh'=>'ღ','th'=>'თ',
            'a'=>'ა','b'=>'ბ','g'=>'გ','d'=>'დ','e'=>'ე','v'=>'ვ','z'=>'ზ','t'=>'ტ','i'=>'ი','k'=>'კ',
            'l'=>'ლ','m'=>'მ','n'=>'ნ','o'=>'ო','p'=>'პ','r'=>'რ','s'=>'ს','u'=>'უ','f'=>'ფ','q'=>'ქ',
            'y'=>'ყ','w'=>'წ','c'=>'ც','x'=>'ხ','j'=>'ჯ','h'=>'ჰ',
        ]);
    }

    public static function allowed(string $label): bool
    {
        return mb_strlen($label) >= 2 && mb_strlen($label) <= 80
            && preg_match('~^[\p{L}\p{N} /\-]+$~uD', $label)
            && !preg_match('~(?<![0-9])/|/(?![0-9])~', $label)
            && !preg_match('~(?:\d[ /-]*){7}~u', $label);
    }

    public static function totals($from = null, $to = null, bool $withBranches = false): array
    {
        $rows = [];
        foreach (['store'=>['requested_products','description'], 'web'=>['catalog_search_events','term']] as $source=>[$table,$field]) {
            $query = DB::table($table);
            if ($from) $query->where('created_at','>=',\Carbon\Carbon::parse($from)->startOfDay());
            if ($to) $query->where('created_at','<',\Carbon\Carbon::parse($to)->addDay()->startOfDay());
            $groupBranches = $withBranches && $source === 'store';
            if ($groupBranches) {
                $query->select('description as label', 'stock_id', 'product_id', 'service_record')->selectRaw('1 as hits');
            } else {
                $query->selectRaw("$field as label, count(*) as hits")->groupBy($field);
            }
            foreach ($query->cursor() as $entry) {
                $label = trim((string)$entry->label);
                if ($label === '') continue;
                $key = self::key($label);
                $rows[$key] ??= ['label'=>$label,'web'=>0,'store'=>0,'total'=>0];
                if (preg_match('/\p{Georgian}/u',$label)) $rows[$key]['label'] = $label;
                $rows[$key][$source] += $entry->hits;
                $rows[$key]['total'] += $entry->hits;
                if ($groupBranches) {
                    $branch = $entry->stock_id ?? 0;
                    $rows[$key]['branches'][$branch] = ($rows[$key]['branches'][$branch] ?? 0) + (int) $entry->hits;
                    $record = $entry->service_record ? json_decode($entry->service_record, true) : null;
                    if ($record && ($record['key'] ?? null) === (string) $key && isset($record['quantity'])) {
                        $signature = $record['signature'];
                        $signal = $record['quantity'] <= 0 ? 'empty' : ($record['outcome'] === 'not_supplied' ? 'review' : null);
                        if ($signal) {
                            $signals = &$rows[$key]['signals'][$branch][$signature];
                            $signals[$signal] = ($signals[$signal] ?? 0) + 1;
                            unset($signals);
                            if ($signal === 'review') {
                                $rows[$key]['review_counts'][$branch] = ($rows[$key]['review_counts'][$branch] ?? 0) + 1;
                            }
                        }
                    }
                    if ($entry->product_id !== null) {
                        $rows[$key]['product_ids'][(int) $entry->product_id] = true;
                    }
                }
            }
        }
        uasort($rows, fn($a,$b)=>$b['total'] <=> $a['total'] ?: strcmp($a['label'],$b['label']));
        return $rows;
    }

    public static function suggestions(string $query): array
    {
        $key = self::key($query);
        $matches = [];
        $groups = CatalogTerms::groups($query);
        foreach (self::totals() as $word=>$row) {
            if (!self::allowed($row['label'])) continue;
            $rank = $word === $key ? 0 : (str_starts_with((string)$word,$key) ? 1 : (str_contains((string)$word,$key) ? 2 : 3));
            if ($rank === 3 && count($groups) > 1) {
                $tokens = CatalogTerms::words((string) $word);
                foreach ($groups as $forms) {
                    $found = false;
                    foreach ($tokens as $token) {
                        foreach ($forms as $form) {
                            if (str_starts_with($token, $form)) { $found = true; break 2; }
                        }
                    }
                    if (!$found) continue 2;
                }
                $rank = 2;
            }
            if ($rank === 3) {
                if (mb_strlen($key)<3) continue;
                $alphabet = array_unique(mb_str_split($key.(string)$word));
                $map = array_combine($alphabet,array_map('chr', range(1,count($alphabet))));
                if (levenshtein(strtr($key,$map),strtr(mb_substr((string)$word,0,mb_strlen($key)),$map))>1) continue;
            }
            $matches[] = [$rank,-$row['total'],$row['label']];
        }
        sort($matches);
        return array_column(array_slice($matches,0,8),2);
    }
}
