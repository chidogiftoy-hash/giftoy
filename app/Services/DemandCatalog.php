<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

final class DemandCatalog
{
    public static function resolve(array $terms, array $matches): array
    {
        $needles = [];
        $index = [];
        $reviews = [];
        foreach (array_chunk(array_map(fn ($key) => hash('sha256', (string) $key), array_keys($terms)), 500) as $batch) {
            foreach (DB::table('demand_catalog_reviews')->whereIn('term_hash', $batch)->pluck('term_hash') as $hash) $reviews[$hash] = true;
        }
        foreach ($matches as $key => $match) {
            if (isset($reviews[hash('sha256', (string) $key)])) continue;
            $label = $terms[$key]['label'];
            if (mb_strlen(trim($label)) < 3 || !preg_match('/\p{L}/u', $label)) continue;
            foreach (CatalogTerms::groups($label) as $forms) {
                $needles[$key][] = $forms;
                foreach ($forms as $form) $index[$form] = [];
            }
        }
        if (!$index) return [];
        foreach (DB::table('products')->select('id', 'title')->cursor() as $product) {
            foreach (CatalogTerms::words($product->title ?? '') as $word) {
                $prefix = '';
                foreach (mb_str_split($word) as $char) {
                    $prefix .= $char;
                    if (isset($index[$prefix])) $index[$prefix][(int) $product->id] = true;
                }
            }
        }
        $result = [];
        foreach ($needles as $key => $words) {
            $sets = [];
            foreach ($words as $forms) {
                $ids = [];
                foreach ($forms as $form) $ids += $index[$form];
                $sets[] = $ids;
            }
            usort($sets, fn ($a, $b) => count($a) <=> count($b));
            $ids = array_shift($sets);
            foreach ($sets as $set) $ids = array_intersect_key($ids, $set);
            if ($ids) $result[$key] = array_keys($ids);
        }
        return $result;
    }

    public static function inventory(array $skuIds, array &$branches, ?string $since): array
    {
        $catalog = $transfers = [];
        $byAccount = [];
        foreach ($branches as $branch) {
            if ($branch['mapped']) $byAccount[$branch['account']] = $branch['id'];
        }
        foreach (array_chunk($skuIds, 500) as $batch) {
            foreach (DB::table('products')->whereIntegerInRaw('id', $batch)->get(['id','title','barcode','img']) as $p) {
                $catalog[$p->id] = ['name'=>$p->title, 'code'=>(string) $p->barcode,
                    'photo'=>$p->img ? '/storage/images/'.rawurlencode($p->img) : null,
                    'total'=>0, 'balances'=>[]];
            }
            // The product administration screen sums positive stock rows.
            $rows = DB::table('product_stocks')->whereIntegerInRaw('product_id', $batch)->where('quantity','>',0)
                ->groupBy('product_id','stock_id')->selectRaw('product_id, stock_id, SUM(quantity) AS qty')->cursor();
            foreach ($rows as $r) {
                if (!isset($catalog[$r->product_id])) continue;
                $account = (string) $r->stock_id;
                if (!isset($byAccount[$account])) {
                    $byAccount[$account] = 'warehouse-'.$account;
                    $branches[] = ['id'=>$byAccount[$account], 'name'=>'საწყობი №'.$account,
                        'address'=>'', 'mapped'=>true, 'account'=>$account];
                }
                $catalog[$r->product_id]['balances'][$byAccount[$account]] = (float) $r->qty;
                $catalog[$r->product_id]['total'] += (float) $r->qty;
            }
            if (!$since) continue;
            $details = DB::table('order_details as d')->join('orders as o','o.id','=','d.order_id')
                ->where('o.order_type',3)->whereNotNull('o.admin_stock_id')->whereNotNull('o.stock_id')
                ->whereIntegerInRaw('d.product_id',$batch)
                ->where(fn ($q) => $q->where('o.created_at','>=',$since)->orWhere('d.finished_at','>=',$since)->orWhere('d.user_finished_at','>=',$since))
                ->select('o.order_number','o.status','o.created_at','o.stock_id','o.admin_stock_id','d.product_id',
                    'd.quantity','d.new_quantity','d.finished_at','d.user_finished_at')->cursor();
            foreach ($details as $d) {
                $transfers[$d->product_id][] = ['number'=>(string) $d->order_number, 'status'=>(int) $d->status,
                    'from'=>(string) $d->stock_id,'to'=>(string) $d->admin_stock_id, 'ordered'=>$d->created_at,
                    'prepared'=>$d->finished_at,'confirmed'=>$d->user_finished_at, 'planned'=>(float) $d->quantity,
                    'actual'=>$d->user_finished_at && $d->new_quantity !== null ? (float) $d->new_quantity : null];
            }
        }
        return [$catalog, $transfers];
    }
}
