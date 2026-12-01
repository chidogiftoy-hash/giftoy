<?php

namespace App\Services\Invoices;

use App\Models\Invoice;
use App\Models\InvoiceSender;
use Illuminate\Support\Facades\DB;

/**
 * ინვოისის ნომერი: {გამგზავნის პრეფიქსი}-{წელი}-{რიგითი ნომერი 4 ციფრით}, მაგ. GT-2026-0007.
 * ნუმერაცია ცალკეა თითოეული გამგზავნისთვის და ყოველ წელს თავიდან იწყება.
 * გამოიძახეთ DB::transaction()-ში: გამგზავნის ჩანაწერი იკეტება, რომ ორმა ერთდროულმა მოთხოვნამ ერთი ნომერი არ აიღოს.
 */
final class InvoiceNumberGenerator
{
    /** @return array{year:int, sequence:int, number:string} */
    public static function next(InvoiceSender $sender, int $year): array
    {
        DB::table('invoice_senders')->where('id', $sender->id)->lockForUpdate()->first();
        $last = Invoice::withTrashed()->where('sender_id', $sender->id)->where('year', $year)->max('sequence');
        $sequence = ((int) $last) + 1;
        $prefix = trim((string) $sender->invoice_prefix) ?: 'INV';
        $number = sprintf('%s-%d-%04d', $prefix, $year, $sequence);
        // სხვა გამგზავნს იგივე პრეფიქსი თუ აქვს — ნომერი მაინც უნიკალური დარჩეს
        while (Invoice::withTrashed()->where('number', $number)->exists()) {
            $sequence++;
            $number = sprintf('%s-%d-%04d', $prefix, $year, $sequence);
        }
        return ['year' => $year, 'sequence' => $sequence, 'number' => $number];
    }
}
