<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

final class DemandInventory
{
    public static function forRows(array $rows): array
    {
        if (!$rows) {
            return [];
        }

        $linked = [];
        $reviewed = [];
        $keysByHash = [];
        foreach (array_keys($rows) as $key) {
            $keysByHash[hash('sha256', (string) $key)] = $key;
        }
        foreach (array_chunk(array_keys($keysByHash), 500) as $hashes) {
            foreach (DB::table('demand_catalog_reviews')->whereIn('term_hash', $hashes)->get(['term_hash', 'product_ids']) as $review) {
                $reviewed[$keysByHash[$review->term_hash]] = json_decode($review->product_ids, true, 512, JSON_THROW_ON_ERROR);
            }
        }
        foreach ($rows as $key => $row) {
            foreach ((!empty($reviewed[$key]) ? $reviewed[$key] : array_keys($row['product_ids'] ?? [])) as $productId) {
                $linked[$productId][$key] = true;
            }
        }

        // Historical requests and website searches may contain only a name.
        // Only exact normalized titles, barcodes or explicit IDs identify a product.
        $matches = [];
        $products = [];
        foreach (DB::table('products')->select('id', 'title', 'barcode', 'barcodes')->cursor() as $product) {
            $keys = $linked[$product->id] ?? [];
            $title = Demand::key((string) $product->title);
            if (isset($rows[$title]) && empty($reviewed[$title])) {
                $keys[$title] = true;
            }
            $barcodes = preg_split('/[\s,;|\[\]"]+/u', (string) $product->barcodes, -1, PREG_SPLIT_NO_EMPTY);
            $barcodes[] = (string) $product->barcode;
            foreach ($barcodes as $barcode) {
                $code = Demand::key($barcode);
                if ($code !== '' && isset($rows[$code]) && empty($reviewed[$code])) {
                    $keys[$code] = true;
                }
            }
            if ($keys) {
                $matches[$product->id] = $keys;
                foreach ($keys as $key => $_) {
                    $products[$key][(int) $product->id] = (string) $product->title;
                }
            }
        }

        $stocks = DB::table('stocks')->orderBy('title')->get(['id', 'infinati_stock_id', 'title'])->keyBy('id');
        $counts = [];
        $quantities = [];
        foreach ($matches as $keys) {
            foreach ($keys as $key => $_) {
                $counts[$key] = ($counts[$key] ?? 0) + 1;
            }
        }
        if ($matches) {
            // Inventory uses the accounting system's branch ID. Requests use stocks.id.
            $balances = DB::table('product_stocks as ps')
                ->join('stocks as s', 's.infinati_stock_id', '=', 'ps.stock_id')
                ->whereIntegerInRaw('ps.product_id', array_keys($matches))
                ->groupBy('ps.product_id', 's.id')
                ->selectRaw('ps.product_id, s.id as branch, SUM(ps.quantity) as quantity')
                ->cursor();
            foreach ($balances as $balance) {
                foreach ($matches[$balance->product_id] as $key => $_) {
                    $quantities[$key][$balance->branch] = ($quantities[$key][$balance->branch] ?? 0) + (int) $balance->quantity;
                }
            }
        }

        $result = [];
        foreach ($rows as $key => $row) {
            $matched = $counts[$key] ?? 0;
            $ids = array_keys($products[$key] ?? []);
            sort($ids, SORT_NUMERIC);
            $signature = $ids ? hash('sha256', implode(',', $ids)) : null;
            $status = $matched ? 'matched' : ((isset($reviewed[$key]) && !$reviewed[$key]) ? 'absent' : 'unresolved');
            $balances = $quantities[$key] ?? [];
            $requests = $row['branches'] ?? [];
            arsort($requests, SORT_NUMERIC);
            $requested = [];
            foreach ($requests as $id => $hits) {
                $stock = $stocks->get($id);
                $quantity = $matched && $stock && $stock->infinati_stock_id !== null ? ($balances[$id] ?? 0) : null;
                $signals = $row['signals'][$id][$signature] ?? [];
                $requested[] = [
                    'id' => $id,
                    'title' => $stock->title ?? 'ფილიალი უცნობია',
                    'hits' => $hits,
                    'quantity' => $quantity,
                    'review' => $row['review_counts'][$id] ?? 0,
                    'empty' => $signals['empty'] ?? 0,
                ];
            }
            arsort($balances, SORT_NUMERIC);
            $other = [];
            foreach ($balances as $id => $qty) {
                if ($qty !== 0 && !isset($requests[$id])) {
                    $other[] = ['title' => $stocks->get($id)->title, 'quantity' => $qty];
                }
            }
            $buy = $status === 'absent' || ($matched && !array_filter($balances, fn ($q) => $q > 0));
            $result[$key] = [
                'matched' => $matched, 'requested' => $requested, 'other' => $other, 'total' => array_sum($balances),
                'status' => $status, 'buy' => $buy, 'signature' => $signature, 'products' => $products[$key] ?? [],
            ];
        }
        return $result;
    }

    public static function capture(string $term, ?int $branch, ?string $outcome, ?int $sku = null): array
    {
        $key = Demand::key($term);
        if ($sku !== null) {
            $account = DB::table('stocks')->where('id', $branch)->value('infinati_stock_id');
            $quantity = $account === null ? null : (int) DB::table('product_stocks')
                ->where('product_id', $sku)->where('stock_id', $account)->sum('quantity');
            return [
                'key' => $key, 'signature' => hash('sha256', (string) $sku), 'status' => 'matched',
                'quantity' => $quantity, 'outcome' => $outcome, 'product_ids' => [$sku],
            ];
        }
        $info = self::forRows([$key => ['branches' => [$branch ?? 0 => 1]]])[$key];
        return [
            'key' => (string) $key, 'signature' => $info['signature'], 'status' => $info['status'],
            'quantity' => $info['requested'][0]['quantity'], 'outcome' => $outcome,
            'product_ids' => array_keys($info['products']),
        ];
    }
}
