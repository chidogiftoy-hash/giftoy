<?php

namespace App\Http\Controllers\Admin\Invoices;

use App\Http\Controllers\Controller;

/** ინვოისების მოდულის საერთო უფლება: config/invoices.php → roles */
abstract class InvoiceBaseController extends Controller
{
    public function __construct()
    {
        $this->middleware(function ($request, $next) {
            $user = $request->user();
            abort_unless($user && (int) $user->is_admin === 1 && $user->hasAnyRole(config('invoices.roles', [])), 403, 'ინვოისებზე წვდომა არ გაქვთ');
            return $next($request);
        });
    }
}
