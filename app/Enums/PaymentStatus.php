<?php

namespace App\Enums;

class PaymentStatus extends BaseEnum
{
    const NOT_PAID = 1;
    const PAID = 2;
    const COURIER_PAID = 3;

    public static function all(): array {
        return [
            ['key' => self::NOT_PAID, 'title' => 'გადაუხდელი','color' => 'badge bg-danger'],
            ['key' => self::PAID, 'title' => 'გადახდილი','color' => 'badge bg-success'],
            ['key' => self::COURIER_PAID, 'title' => 'გადახდა კურიერთან','color' => 'badge bg-success'],
        ];
    }
}
