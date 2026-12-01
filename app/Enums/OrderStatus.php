<?php

namespace App\Enums;

class OrderStatus extends BaseEnum
{
    const CANCELED = 1;
    const PENDING = 2;
    const PREPARED = 3;
    const COMPLETED = 4;


    public static function all(): array {
        return [
            ['key' => self::CANCELED, 'title' => 'გაუქმებული','color' => 'badge bg-danger'],
            ['key' => self::PENDING, 'title' => 'მზადდება','color' => 'badge bg-warning'],
            ['key' => self::PREPARED, 'title' => 'გამზადებული','color' => 'badge bg-info'],
            ['key' => self::COMPLETED, 'title' => 'დასრულებული','color' => 'badge bg-success'],
        ];
    }
}
