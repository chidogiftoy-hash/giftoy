<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class MaintenanceMode
{
    public function handle(Request $request, Closure $next)
    {
        // აქ ჩაწერ whitelist IP-ები
        $allowedIps = [
            '5.152.77.70',
            '213.173.15.174',
            '213.173.15.145',
            '212.58.119.135',
            '185.115.5.3',
            '185.70.53.75',
        ];

        // თუ maintenance ჩართულია
        $maintenance = false;

        if ($maintenance && !in_array($request->ip(), $allowedIps)) {
            return response()->view('maintenance'); // resources/views/maintenance.blade.php
        }

        return $next($request);
    }
}
