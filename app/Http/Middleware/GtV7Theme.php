<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\View;

/**
 * 2026-12-15: ახალი დიზაინი (V7.1) — ცალკე ფენა.
 *
 * ჩართვისას resources/v7 ხედების საქაღალდე წინ დგება: თუ გვერდს ახალი ვერსია აქვს (resources/v7/website/...),
 * ის ჩანს, თუ არა — ძველი გვერდი უცვლელად. კონტროლერები, ფასები, კალათა და გადახდა იგივეა.
 *
 * რეჟიმი: storage/app/gt-v7.json {"mode":"off"|"staff"|"all"}
 *   off   — ყველა ძველ დიზაინს ხედავს (ნაგულისხმევი, ფაილი რომ არ იყოს).
 *   staff — ახალს ხედავს მხოლოდ გუნდის წევრი, რომელმაც ჩართო (?v7=1; გამორთვა ?v7=0).
 *   all   — ყველა ხედავს ახალს; ღილაკით „ძველი ვერსია" შეუძლია დაბრუნება (?v7=0).
 *   გამოსადეგ მომხმარებელს ქვედა კუთხეში ჩანს ღილაკი „ძველი / ახალი ვერსია".
 * დაბრუნება ძველზე: mode = off (ერთი ღილაკი /gt/v7-ზე). ძველი ფაილები ხელუხლებელია.
 */
class GtV7Theme
{
    public const FILE = 'app/gt-v7.json';
    public const COOKIE = 'gt_v7';

    public static function mode(): string
    {
        static $m = null;
        if ($m === null) {
            $j = json_decode((string) @file_get_contents(storage_path(self::FILE)), true);
            $m = in_array($j['mode'] ?? '', ['off', 'staff', 'all'], true) ? $j['mode'] : 'off';
        }
        return $m;
    }

    public static function staff($user): bool
    {
        try {
            return $user && \App\Services\Hr\HrDirectory::roleOf($user) !== null;
        } catch (\Throwable $e) {
            return false;
        }
    }

    public function handle(Request $request, Closure $next)
    {
        $on = false;
        $eligible = false;
        $setCookie = null;
        try {
            // ადმინის, HR-ის და სხვა სამსახურებრივი გვერდები ძველად რჩება
            $site = ! $request->is('admin', 'admin/*', 'hr', 'hr/*', 'cash', 'cash/*', 'chat', 'chat/*', 'invoices', 'invoices/*', 'career', 'career/*', 'gt/*', 'api/*');
            $mode = self::mode();
            // all: ყველას შეუძლია არჩევა (ნაგულისხმევად ახალი); staff: მხოლოდ გუნდს (ნაგულისხმევად ძველი)
            $eligible = $site && ($mode === 'all' || ($mode === 'staff' && self::staff($request->user())));
            if ($eligible) {
                $q = $request->query('v7');
                if ($q === '1' || $q === '0') {
                    $setCookie = $q;
                }
                $pref = $setCookie ?? (string) $request->cookie(self::COOKIE);
                $on = $mode === 'all' ? $pref !== '0' : $pref === '1';
            }
            if ($on) {
                View::getFinder()->prependLocation(resource_path('v7'));
                View::share('gtV7', true);
            }
        } catch (\Throwable $e) {
            report($e);
            $on = false;
            $eligible = false;
        }
        $response = $next($request);
        if ($setCookie !== null && method_exists($response, 'withCookie')) {
            $response->withCookie(cookie(self::COOKIE, $setCookie, 60 * 24 * 60));
        }
        if ($eligible) {
            self::addSwitch($request, $response, $on);
        }
        return $response;
    }

    /** "ძველი / ახალი ვერსია" ღილაკი გვერდის ბოლოში (მხოლოდ ჩვეულებრივ HTML გვერდზე) */
    private static function addSwitch(Request $request, $response, bool $on): void
    {
        try {
            if (! $request->isMethod('GET') || $request->ajax() || $request->expectsJson() || $response->getStatusCode() !== 200) {
                return;
            }
            if (! str_contains((string) $response->headers->get('Content-Type', 'text/html'), 'text/html') || ! method_exists($response, 'setContent')) {
                return;
            }
            $html = (string) $response->getContent();
            $pos = strripos($html, '</body>');
            if ($pos === false) {
                return;
            }
            $url = e($request->fullUrlWithQuery(['v7' => $on ? '0' : '1']));
            $txt = $on ? 'ძველი ვერსია' : 'ახალი ვერსია';
            $btn = '<div id="gtV7Sw" style="position:fixed;left:12px;bottom:12px;z-index:1080;display:flex;align-items:center;gap:2px;'
                . 'background:#451952;border-radius:99px;box-shadow:0 6px 18px rgba(69,25,82,.3);font:600 13px/1 FiraGO,sans-serif">'
                . '<a href="' . $url . '" rel="nofollow" style="color:#fff;text-decoration:none;padding:10px 6px 10px 14px">⇄ ' . $txt . '</a>'
                . '<button type="button" aria-label="დახურვა" onclick="this.parentNode.style.display=\'none\';try{sessionStorage.setItem(\'gtV7Sw\',1)}catch(e){}" '
                . 'style="border:0;background:none;color:#fff;opacity:.7;padding:10px 12px 10px 6px;cursor:pointer;font-size:13px">✕</button></div>'
                . '<script>try{if(sessionStorage.getItem("gtV7Sw"))document.getElementById("gtV7Sw").style.display="none"}catch(e){}'
                . 'if(window.matchMedia&&matchMedia("(max-width:991.98px)").matches){var s=document.getElementById("gtV7Sw");if(s)s.style.bottom="84px"}</script>';
            $response->setContent(substr($html, 0, $pos) . $btn . substr($html, $pos));
        } catch (\Throwable $e) {
            report($e);
        }
    }
}
