<?php

namespace App\Services\Invoices;

/**
 * ინვოისის ჯამები. ყველა გამოთვლა თეთრებში (მთელი რიცხვები), რომ დამრგვალების შეცდომა არ დაგროვდეს.
 *
 *  - ხაზის ჯამი = რაოდენობა × ფასი, დამრგვალებული თეთრამდე
 *  - ფასები დღგ-ს ჩათვლით:  სულ = ჯამი;  დღგ = სულ × r / (100 + r);  დღგ-ს გარეშე = სულ − დღგ
 *  - ფასები დღგ-ს გარეშე:   დღგ-ს გარეშე = ჯამი;  დღგ = ჯამი × r / 100;  სულ = ჯამი + დღგ
 */
final class InvoiceCalculator
{
    /**
     * @param array<int, array{quantity: float|int|string, unit_price: float|int|string}> $items
     * @return array{lines: int[], subtotal: int, vat: int, total: int}  ყველა თანხა თეთრებში
     */
    public static function calculate(array $items, float $vatRate, bool $pricesIncludeVat): array
    {
        $lines = [];
        $sum = 0;
        foreach ($items as $item) {
            $priceCents = (int) round(((float) $item['unit_price']) * 100);
            $line = (int) round(((float) $item['quantity']) * $priceCents);
            $lines[] = $line;
            $sum += $line;
        }
        if ($vatRate <= 0) {
            return ['lines' => $lines, 'subtotal' => $sum, 'vat' => 0, 'total' => $sum];
        }
        if ($pricesIncludeVat) {
            $vat = (int) round($sum * $vatRate / (100 + $vatRate));
            return ['lines' => $lines, 'subtotal' => $sum - $vat, 'vat' => $vat, 'total' => $sum];
        }
        $vat = (int) round($sum * $vatRate / 100);
        return ['lines' => $lines, 'subtotal' => $sum, 'vat' => $vat, 'total' => $sum + $vat];
    }

    public static function toMoney(int $cents): string
    {
        return number_format($cents / 100, 2, '.', '');
    }

    public static function format(float|string|null $amount): string
    {
        return number_format((float) $amount, 2, '.', ' ');
    }
}
