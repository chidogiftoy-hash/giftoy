<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

/**
 * 2026-12-13: საიტი ორ მისამართზე იხსნებოდა (giftoy.ge და www.giftoy.ge). ბრაუზერი შესვლას (cookie-ს) თითოეულ
 * მისამართზე ცალკე ინახავს, ამიტომ ერთზე შესული თანამშრომელი/მომხმარებელი მეორეზე გადასვლისას „გამოგდებული“ ჩანდა
 * და თავიდან შესვლა უწევდა. ახლა www.giftoy.ge-ზე ყოველი გახსნა მუდმივად გადადის giftoy.ge-ზე (იგივე გვერდი).
 * მხოლოდ GET/HEAD — ფორმის გაგზავნა (POST) არ წყდება.
 */
class CanonicalHost
{
    public const FROM = ['www.giftoy.ge'];
    public const TO = 'giftoy.ge';

    public function handle(Request $request, Closure $next)
    {
        if (in_array(strtolower($request->getHost()), self::FROM, true) && in_array($request->getMethod(), ['GET', 'HEAD'], true)) {
            return redirect()->away('https://' . self::TO . $request->getRequestUri(), 301)->header('Cache-Control', 'public, max-age=86400');
        }
        return $next($request);
    }
}
