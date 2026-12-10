<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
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
        $out = ['auth' => true, 'num' => $num, 'name' => trim((string) ($u->name ?? '')),
            'share' => $num !== '' ? url('/gt/c/' . self::token((int) $u->id)) : null];
        // The card is drawn first (?part=num); the totals come in a second, cached request.
        if ($request->query('part') === 'num') {
            return response()->json($out, 200, $no);
        }

        return response()->json($out + self::totals((int) $u->id), 200, $no);
    }

    /** Spent and estimated saving on the customer's paid, not cancelled site orders (cached for 10 minutes). */
    private static function totals(int $uid): array
    {
        try {
            return Cache::remember('gt.card.totals.' . $uid, 600, function () use ($uid) {
                $saved = 0.0;
                $spent = 0.0;
                $q = DB::table('orders')->where('user_id', $uid)->where('payment_status', 2)->where('status', '!=', 1);
                $ids = $q->pluck('id')->all();
                if ($ids) {
                    $spent += (float) DB::table('orders')->whereIn('id', $ids)->sum('shipping_charge');
                }
                foreach (array_chunk($ids, 500) as $chunk) {
                    $lines = DB::table('order_details as d')->leftJoin('products as p', 'p.id', '=', 'd.product_id')
                        ->whereIn('d.order_id', $chunk)->where('d.status', 'active')
                        ->get(['d.quantity', 'd.total_price', 'p.price']);
                    foreach ($lines as $l) {
                        $spent += (float) $l->total_price;
                        if ($l->price === null) {
                            continue;
                        }
                        $diff = (float) $l->price * (float) $l->quantity - (float) $l->total_price;
                        if ($diff > 0.004) {
                            $saved += $diff;
                        }
                    }
                }

                return ['saved' => round($saved, 2), 'spent' => round($spent, 2), 'orders' => count($ids)];
            });
        } catch (\Throwable $e) {
            report($e);

            return ['saved' => 0.0, 'spent' => 0.0, 'orders' => 0];
        }
    }

    /** Share link token: user id + a signature, so the link cannot be guessed for another customer. */
    private static function token(int $id): string
    {
        return $id . '-' . substr(hash_hmac('sha256', 'gtcard|' . $id, (string) config('app.key')), 0, 20);
    }

    /** Shared discount card: only the barcode (no digits), for scanning at the till. */
    public function shared(string $token)
    {
        $h = ['Cache-Control' => 'no-store', 'X-Robots-Tag' => 'noindex, nofollow', 'Referrer-Policy' => 'no-referrer'];
        $num = '';
        $name = '';
        if (preg_match('/^(\d{1,10})-([a-f0-9]{20})$/', $token, $m) && hash_equals(self::token((int) $m[1]), $token)) {
            $u = DB::table('users')->where('id', (int) $m[1])->first(['name', 'personal_num']);
            if ($u) {
                $num = preg_replace('/\D/', '', (string) ($u->personal_num ?? ''));
                $name = trim((string) ($u->name ?? ''));
            }
        }
        $e = fn ($s) => htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');
        $body = $num === ''
            ? '<p class="t">ბარათი ვერ მოიძებნა</p>'
            : '<p class="t">ფასდაკლების ბარათი</p>' . ($name !== '' ? '<p class="n">' . $e($name) . '</p>' : '')
              . '<div class="bc"><svg id="bc"></svg></div><p class="h">აჩვენე მოლარეს და დაასკანერებინე</p>'
              . '<div class="ad"><div class="iv"><p class="q1">შენ ყიდულობ, მყიდველად მე ვითვლები 😄</p>'
              . '<p class="q2">სად და რა იყიდე, შეტყობინება მე მომდის.</p>'
              . '<p class="q2">ნივთის შეცვლა გინდა ან დეტალები გაინტერესებს? <b>ისევ მე გჭირდები! 💜</b></p></div>'
              . '<p class="w">შენც დარეგისტრირდი 👇</p>'
              . '<a class="rg" href="' . $e(url('/register')) . '">რეგისტრაცია — შენი ბარათი</a>'
              . '<a class="st" href="' . $e(url('/')) . '">giftoy.ge</a></div>'
              . '<script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.4/dist/JsBarcode.all.min.js"></script>'
              . '<script>try{JsBarcode("#bc",' . json_encode($num) . ',{format:"CODE128",displayValue:false,height:110,width:2.6,margin:0,background:"#ffffff",lineColor:"#000000"})}catch(e){}</script>';
        $html = '<!doctype html><html lang="ka"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            . '<meta name="robots" content="noindex,nofollow"><title>Giftoy · ფასდაკლების ბარათი</title><style>'
            . '*{box-sizing:border-box}body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-items:center;background:#f4eff9;font:16px/1.5 system-ui,sans-serif;padding:16px}'
            . '.c{width:min(100%,440px);border-radius:26px;padding:22px 20px 20px;color:#fff;background:linear-gradient(135deg,#3b1257 0%,#5e2a86 55%,#8a4fc0 100%);box-shadow:0 14px 34px rgba(59,18,87,.3);text-align:center}'
            . '.l{font-weight:900;font-size:24px;color:#ff8c1a;margin:0 0 6px}.t{margin:0;font-size:14px;opacity:.9}.n{margin:2px 0 0;font-size:20px;font-weight:800}'
            . '.bc{background:#fff;border-radius:18px;padding:18px 14px;margin:16px 0 10px}.bc svg{width:100%;height:120px;display:block}.h{margin:0;font-size:14px;opacity:.9}'
            . '.ad{margin-top:18px;padding-top:16px;border-top:1px solid rgba(255,255,255,.2)}.iv{position:relative;background:#fff;color:#2a1240;border-radius:20px;padding:18px 18px 14px;text-align:left;box-shadow:0 10px 24px rgba(0,0,0,.22)}.iv:after{content:"";position:absolute;left:28px;top:-9px;width:18px;height:18px;background:#fff;transform:rotate(45deg);border-radius:3px}.q1{margin:0 0 10px;font-size:22px;line-height:1.3;font-weight:900;color:#3b1257}.q2{margin:0 0 8px;font-size:17.5px;line-height:1.45;font-weight:600}.q2:last-child{margin:0}.q2 b{color:#8a4fc0;font-weight:900;white-space:nowrap}.w{margin:18px 0 12px;font-size:23px;line-height:1.3;font-weight:900;color:#ffb35c;text-shadow:0 2px 8px rgba(0,0,0,.18)}'
            . '.rg{display:block;background:#ff8c1a;color:#fff;text-decoration:none;font-weight:800;font-size:17px;border-radius:14px;padding:14px 16px;box-shadow:0 6px 16px rgba(255,140,26,.35)}'
            . '.st{display:inline-block;margin-top:10px;color:#fff;opacity:.85;font-size:14px}'
            . '</style></head><body><div class="c"><p class="l">giftoy</p>' . $body . '</div></body></html>';

        return response($html, $num === '' ? 404 : 200, $h + ['Content-Type' => 'text/html; charset=UTF-8']);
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
