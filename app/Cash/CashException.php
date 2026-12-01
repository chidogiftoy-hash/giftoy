<?php

namespace App\Cash;

use RuntimeException;

/**
 * სალაროს ბიზნეს-შეცდომა. კონტროლერი აბრუნებს {"error": "..."} და HTTP სტატუსს.
 * 400 ვალიდაცია, 403 უფლება, 404 ვერ მოიძებნა, 409 ვერსიის კონფლიქტი, 410 ვადა გასულია.
 */
class CashException extends RuntimeException
{
    public function __construct(string $message, public int $status = 400, public array $extra = [])
    {
        parent::__construct($message);
    }
}
