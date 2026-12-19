<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken as Middleware;

class VerifyCsrfToken extends Middleware
{
    /**
     * The URIs that should be excluded from CSRF verification.
     *
     * @var array<int, string>
     */
    protected $except = [
        'bog-pay/payment-callback',
        'tbc-pay/payment-callback',
        // სალაროს API: CashController ამოწმებს Origin-ს, JSON Content-Type-სა და სესიას
        'cash-api/*',
        // HR-ის API: HrController ამოწმებს Origin-სა და სესიას
        'hr/api/*',
        // ღილაკების სტატისტიკა (gm-track.js, sendBeacon): მხოლოდ ავტორიზებული თანამშრომლის საკუთარ დაჭერებს წერს
        'gm-ui-track'
    ];
}
