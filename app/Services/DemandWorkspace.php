<?php

namespace App\Services;

use App\Models\RequestedProduct;
use Illuminate\Support\Facades\DB;

final class DemandWorkspace
{
    public static function data(): array
    {
        $events = [];
        $terms = [];
        $append = static function ($entry, bool $store) use (&$events, &$terms) {
            $label = trim((string) ($store ? $entry->description : $entry->term));
            if ($label === '' && $store && $entry->product_id) $label = '#'.$entry->product_id;
            if ($label === '') return;
            $key = Demand::key($label);
            $record = $store ? $entry->service_record : null;
            $sku = $store ? $entry->product_id : null;
            $time = (string) $entry->created_at;
            $terms[$key] ??= ['label' => $label];
            $events[] = [
                'id' => ($store ? 'r' : 's').$entry->id, 'key' => $key,
                'sku' => $sku, 'raw' => $label, 'source' => $store ? 'store' : 'search',
                'branchId' => $store && $entry->stock_id ? (string) $entry->stock_id : null,
                'date' => substr($time, 0, 10), 'time' => substr($time, 11, 8),
                'employee' => $store ? trim(($entry->user?->name ?? '').' '.($entry->user?->surname ?? '')) : null,
                'snapshot' => ($record['key'] ?? null) === $key ? $record : null,
                'requestedQty' => null,
            ];
        };
        RequestedProduct::with('user:id,name,surname')->chunkById(500, function ($items) use ($append) {
            foreach ($items as $entry) $append($entry, true);
        });
        foreach (DB::table('catalog_search_events')->select('intent as id','term','created_at')->cursor() as $entry) $append($entry, false);

        $branches = DB::table('stocks')->orderBy('title')->get(['id','title','address','infinati_stock_id'])
            ->map(fn ($b) => ['id' => (string) $b->id, 'name' => $b->title, 'address' => (string) $b->address, 'mapped' => $b->infinati_stock_id !== null, 'account'=>(string) $b->infinati_stock_id])->values()->all();
        $matches = DemandInventory::forRows($terms);
        $related = DemandCatalog::resolve($terms, $matches);
        $exactTitles = [];
        $searchLabels = array_unique(array_column(array_filter($events, fn ($event) => $event['source'] === 'search'), 'raw'));
        foreach (array_chunk($searchLabels, 500) as $batch) {
            foreach (DB::table('products')->whereIn('title', $batch)->get(['id', 'title']) as $item) {
                $exactTitles[mb_strtolower(trim($item->title))][] = (int) $item->id;
            }
        }
        $products = [];
        $lines = [];
        $skuIds = [];
        foreach ($events as &$event) {
            $key = $event['key'];
            $info = $matches[$key];
            $matchesForTerm = array_keys($info['products']);
            $extraCandidates = array_diff($related[$key] ?? [], $matchesForTerm);
            $sku = $event['sku'] ? (int) $event['sku'] : null;
            $exact = $event['source'] === 'search' ? ($exactTitles[mb_strtolower($event['raw'])] ?? []) : [];
            if ($sku === null && count($exact) === 1) {
                $sku = $exact[0];
            }
            if ($sku === null && count($matchesForTerm) === 1 && !$extraCandidates) {
                $sku = (int) $matchesForTerm[0];
            }
            $ids = $sku === null ? [] : [$sku];
            $id = $sku === null ? 'term-'.hash('sha256', $key) : 'sku-'.$sku;
            $products[$id] ??= [
                'id'=>$id, 'name'=>$event['raw'], 'skus'=>$ids, 'byWords'=>false,
                'kind'=>$ids ? 'matched' : 'new',
            ];
            foreach ($ids as $sku) $skuIds[$sku][$id] = true;
            $record = $event['snapshot'];
            $event['stockAt'] = $ids && ($record['signature'] ?? null) === hash('sha256', implode(',', $ids)) ? ($record['quantity'] ?? null) : null;
            $event['fulfilled'] = ['supplied'=>'yes','not_supplied'=>'no'][$record['outcome'] ?? ''] ?? 'unknown';
            $event['sourceProductId'] = $event['productId'] = $id;
            unset($event['snapshot'], $event['key'], $event['sku']);
        }
        unset($event);
        $since = $events ? min(array_column($events, 'date')) : null;
        [$catalog, $transfers] = DemandCatalog::inventory(array_keys($skuIds), $branches, $since);
        foreach ($products as &$p) {
            $p['skus'] = array_values(array_filter($p['skus'], fn ($sku) => isset($catalog[$sku])));
            if (!$p['skus']) $p['kind'] = 'new';
            else $p['name'] = $catalog[$p['skus'][0]]['title'] ?? $catalog[$p['skus'][0]]['name'] ?? $p['name'];
            foreach ($p['skus'] as $sku) {
                foreach ($catalog[$sku]['balances'] as $branch => $qty) {
                    $lines[$p['id']][$branch] = ($lines[$p['id']][$branch] ?? 0) + $qty;
                }
            }
        }
        unset($p);
        return ['today'=>now('Asia/Tbilisi')->toDateString(),'branches'=>$branches,
            'products'=>array_values($products),'events'=>$events,'balances'=>$lines,
            'catalog'=>$catalog,'transfers'=>$transfers];
    }
}
