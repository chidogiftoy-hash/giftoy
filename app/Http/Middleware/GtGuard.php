<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/**
 * Old test addresses that were left open to everyone (a products dump and bank payment tests).
 * Only a signed-in administrator may open them now; anyone else gets "page not found".
 * The accounting program's own addresses (/infinati/...) are NOT touched, at the owner's request.
 */
class GtGuard
{
    private const CLOSED = ['test', 'bog_pay', 'bog_pay_refund', 'tbc_pay_refund'];

    /** Unfinished pages of the old panel: their data model was never written, so they only ever failed. */
    private const DEAD = ['admin/settings/contact', 'admin/settings/contact/update', 'admin/settings/about', 'admin/settings/about/update'];

    public function handle(Request $request, Closure $next)
    {
        if (in_array(strtolower(trim($request->path(), '/')), self::DEAD, true) && ! class_exists(\App\Models\GeneralSetting::class)) {
            abort(404);
        }
        if (in_array(strtolower(trim($request->path(), '/')), self::CLOSED, true) && ! $request->isMethod('OPTIONS')) {
            $user = null;
            try {
                $user = Auth::user();
            } catch (\Throwable $e) {
                report($e);
            }
            if (! $user || (int) ($user->is_admin ?? 0) !== 1) {
                abort(404);
            }
        }

        return $next($request);
    }
}
