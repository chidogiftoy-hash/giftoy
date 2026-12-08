<?php

namespace App\Http\Middleware;

use App\Support\GtPromoApply;
use Closure;
use Illuminate\Http\Request;

/**
 * Keeps site prices in line with confirmed promotions (see App\Support\GtPromoApply).
 * The check runs after the page has been sent, so visitors never wait for it.
 */
class GtPromoTick
{
    public function handle(Request $request, Closure $next)
    {
        return $next($request);
    }

    public function terminate($request, $response): void
    {
        try {
            GtPromoApply::tick();
        } catch (\Throwable $e) {
            report($e);
        }
    }
}
