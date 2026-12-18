<?php

namespace App\Http\Middleware;

use App\Services\GmRestrict;
use Closure;
use Illuminate\Http\Request;

/** აქტიური შეზღუდვის მქონე მომხმარებელს უზღუდავს შეკვეთას, შეფასებას ან შესვლას. */
class GmCustomerRestrict
{
    const ORDER_ROUTES = ['user.checkout', 'user.checkout.invoice', 'user.confirm.order'];
    const REVIEW_ROUTES = ['product.review', 'receipt.rate.store'];

    public function handle(Request $request, Closure $next)
    {
        try {
            $isApi = $request->is('api/*');
            $u = $isApi ? $request->user('sanctum') : $request->user();
            if (!$u) {
                return $next($request);
            }
            $active = GmRestrict::active((int) $u->id);
            if ($active->isEmpty()) {
                return $next($request);
            }
            $route = optional($request->route())->getName();
            $path = $request->path();
            if (str_starts_with($path, 'account-restricted') || $route === 'logout') {
                return $next($request);
            }
            $scopes = $active->pluck('scope')->all();
            $block = in_array('login', $scopes, true)
                || (in_array('order', $scopes, true) && (in_array($route, self::ORDER_ROUTES, true) || $path === 'api/orders/make_order'))
                || (in_array('review', $scopes, true) && in_array($route, self::REVIEW_ROUTES, true));
            if (!$block) {
                return $next($request);
            }
            $msg = 'საიტის წესების შესაძლო დარღვევის გამო ' . GmRestrict::scopeText($active->first()->scope) . ' დროებით შეზღუდულია.';
            if ($isApi) {
                return response()->json(['status' => 0, 'restricted' => true, 'message' => $msg], 403);
            }
            if (in_array('login', $scopes, true)) {
                auth()->guard('web')->logout();
                $request->session()->put('gm_restrict_uid', (int) $u->id);
            }
            if ($request->ajax() || $request->wantsJson()) {
                return response()->json(['status' => 0, 'restricted' => true, 'message' => $msg, 'redirect' => url('/account-restricted')], 403);
            }
            return redirect('/account-restricted');
        } catch (\Throwable $e) {
            return $next($request);
        }
    }
}
