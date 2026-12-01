<?php

namespace App\Services\Invoices;

/**
 * თანხა ქართული სიტყვებით (ოცობითი სისტემა):
 *   1 225.50 GEL → „ათას ორას ოცდახუთი ლარი და 50 თეთრი“
 */
final class AmountInWords
{
    private const UNITS = [
        0 => 'ნული', 1 => 'ერთი', 2 => 'ორი', 3 => 'სამი', 4 => 'ოთხი', 5 => 'ხუთი', 6 => 'ექვსი', 7 => 'შვიდი', 8 => 'რვა', 9 => 'ცხრა',
        10 => 'ათი', 11 => 'თერთმეტი', 12 => 'თორმეტი', 13 => 'ცამეტი', 14 => 'თოთხმეტი', 15 => 'თხუთმეტი', 16 => 'თექვსმეტი',
        17 => 'ჩვიდმეტი', 18 => 'თვრამეტი', 19 => 'ცხრამეტი',
    ];

    /** ოცეულების ფუძე: 20 ოც-, 40 ორმოც-, 60 სამოც-, 80 ოთხმოც- */
    private const TWENTIES = [1 => 'ოც', 2 => 'ორმოც', 3 => 'სამოც', 4 => 'ოთხმოც'];

    /** ასეულების ფუძე: 100 ას-, 200 ორას- ... */
    private const HUNDREDS = [1 => 'ას', 2 => 'ორას', 3 => 'სამას', 4 => 'ოთხას', 5 => 'ხუთას', 6 => 'ექვსას', 7 => 'შვიდას', 8 => 'რვაას', 9 => 'ცხრაას'];

    public static function number(int $n): string
    {
        if ($n < 0) {
            return 'მინუს ' . self::number(-$n);
        }
        if ($n === 0) {
            return self::UNITS[0];
        }
        return self::compose($n, true);
    }

    /** $final = true — რიცხვი სიტყვით მთავრდება („ასი“), false — შემდეგ სიტყვას უკავშირდება („ას“) */
    private static function compose(int $n, bool $final): string
    {
        $parts = [];
        foreach ([[1000000000, 'მილიარდ'], [1000000, 'მილიონ']] as [$size, $stem]) {
            if ($n >= $size) {
                $count = intdiv($n, $size);
                $n %= $size;
                $parts[] = self::compose($count, true) . ' ' . $stem . ($n === 0 && $final ? 'ი' : '');
            }
        }
        if ($n >= 1000) {
            $count = intdiv($n, 1000);
            $n %= 1000;
            $word = 'ათას' . ($n === 0 && $final ? 'ი' : '');
            $parts[] = $count === 1 ? $word : self::compose($count, true) . ' ' . $word;
        }
        if ($n >= 100) {
            $h = intdiv($n, 100);
            $n %= 100;
            $parts[] = self::HUNDREDS[$h] . ($n === 0 && $final ? 'ი' : '');
        }
        if ($n > 0) {
            $parts[] = self::belowHundred($n);
        }
        return implode(' ', $parts);
    }

    private static function belowHundred(int $n): string
    {
        if ($n < 20) {
            return self::UNITS[$n];
        }
        $stem = self::TWENTIES[intdiv($n, 20)];
        $rest = $n % 20;
        return $rest === 0 ? $stem . 'ი' : $stem . 'და' . self::UNITS[$rest];
    }

    /** თანხა ვალუტით: „ორას ოცდახუთი ლარი და 50 თეთრი“ */
    public static function money(float|string $amount, string $currency = 'GEL'): string
    {
        $cents = (int) round(((float) $amount) * 100);
        $negative = $cents < 0;
        $cents = abs($cents);
        $major = intdiv($cents, 100);
        $minor = $cents % 100;
        $names = config('invoices.currencies.' . $currency) ?? ['major' => $currency, 'minor' => ''];
        $text = self::number($major) . ' ' . $names['major'];
        if ($minor > 0 && $names['minor'] !== '') {
            $text .= ' და ' . str_pad((string) $minor, 2, '0', STR_PAD_LEFT) . ' ' . $names['minor'];
        }
        return ($negative ? 'მინუს ' : '') . $text;
    }
}
