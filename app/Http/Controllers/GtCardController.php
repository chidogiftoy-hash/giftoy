<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Storefront extras (2026-12-10), read-only:
 *  - card(): the signed-in customer's discount card number (personal number) and the estimated saving on
 *    their site orders (today's regular price minus what was paid, the same estimate as /gt/orders/info).
 *  - kids(): subcategories of the category page being viewed, for the dropdown under its title.
 */
class GtCardController extends Controller
{
    public function card(Request $request)
    {
        $no = ['Cache-Control' => 'no-store'];
        $u = auth()->user();
        if (! $u) {
            return response()->json(['auth' => false], 200, $no);
        }
        $num = preg_replace('/\D/', '', (string) ($u->personal_num ?? ''));
        $saved = 0.0;
        $orders = 0;
        try {
            $ids = DB::table('orders')->where('user_id', $u->id)->where('status', '!=', 1)->pluck('id')->all();
            $orders = count($ids);
            foreach (array_chunk($ids, 500) as $chunk) {
                $lines = DB::table('order_details as d')->leftJoin('products as p', 'p.id', '=', 'd.product_id')
                    ->whereIn('d.order_id', $chunk)->where('d.status', 'active')
                    ->get(['d.quantity', 'd.total_price', 'p.price']);
                foreach ($lines as $l) {
                    if ($l->price === null) {
                        continue;
                    }
                    $diff = (float) $l->price * (float) $l->quantity - (float) $l->total_price;
                    if ($diff > 0.004) {
                        $saved += $diff;
                    }
                }
            }
        } catch (\Throwable $e) {
            report($e);
        }

        return response()->json(['auth' => true, 'num' => $num, 'name' => trim((string) ($u->name ?? '')),
            'saved' => round($saved, 2), 'orders' => $orders], 200, $no);
    }

    public function kids(Request $request)
    {
        $path = '/' . trim((string) $request->query('path', ''), '/');
        $out = ['main' => null, 'cur' => null, 'kids' => []];
        try {
            $tree = GtSeoController::tree();
            $id = $tree['paths'][$path] ?? ($tree['alias'][$path] ?? null);
            if ($id !== null && isset($tree['c'][$id])) {
                $c = $tree['c'];
                $top = $c[$id]['main'] ? $id : (int) $c[$id]['top'];
                if ($top && isset($c[$top])) {
                    $out['main'] = ['title' => $c[$top]['title'], 'path' => $c[$top]['path'], 'n' => (int) $c[$top]['total']];
                    $out['cur'] = $id === $top ? null : $c[$id]['path'];
                    foreach ($tree['kids'][$top] ?? [] as $k) {
                        if (isset($c[$k]) && $c[$k]['path'] && (int) $c[$k]['total'] > 0) {
                            $out['kids'][] = ['title' => $c[$k]['title'], 'path' => $c[$k]['path'], 'n' => (int) $c[$k]['total']];
                        }
                    }
                }
            }
        } catch (\Throwable $e) {
            report($e);
        }

        return response()->json($out)->header('Cache-Control', 'public, max-age=600');
    }
}
