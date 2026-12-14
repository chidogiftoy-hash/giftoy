<?php

namespace App\Services\Chat;

/**
 * 2026-12-13: ჩატის „სიგნალი“ — პატარა სტატიკური ფაილი public/chat-pulse.txt.
 * ყოველ ცვლილებაზე (ახალი შეტყობინება, ✅/❌, „ნახა“, AI-ის შემოთავაზება, ჯგუფი) მისი შიგთავსი იცვლება.
 * ბრაუზერები ამ ფაილს რამდენიმე წამში ერთხელ კითხულობენ (PHP-ის და სესიის გარეშე) და ჩატის მონაცემს
 * მხოლოდ ცვლილებისას ითხოვენ — ასე სერვერზე მოთხოვნები მრავალჯერ ნაკლებია (ასევე მუშაობს HR-ის hr-pulse.txt).
 * ფაილი რომ ვერ ჩაიწეროს ან ვერ წაიკითხოს, ჩატი ძველი რიტმით (რამდენიმე წამში ერთხელ) აგრძელებს მუშაობას.
 */
class ChatPulse
{
    public static function file(): string
    {
        return public_path('chat-pulse.txt');
    }

    /**
     * მიმდინარე მნიშვნელობა. '' = სიგნალი არ მუშაობს (ფაილი არ არსებობს ან PHP მას ვერ წერს) —
     * ამ შემთხვევაში ბრაუზერი თვითონ გადადის ძველ რიტმზე და არაფერი იკარგება.
     */
    public static function read(): string
    {
        $f = self::file();
        if (!@is_file($f) || !@is_writable($f)) {
            return '';
        }
        $v = @file_get_contents($f);
        return is_string($v) ? substr(trim($v), 0, 40) : '';
    }

    public static function bump(): void
    {
        try {
            ChatPush::later();   // Web Push: პასუხის შემდეგ, ერთხელ მოთხოვნაზე
        } catch (\Throwable $e) {
        }
        try {
            $f = self::file();
            $v = sprintf('%.4f-%04x', microtime(true), random_int(0, 65535));
            // ჯერ დროებით ფაილში, მერე გადარქმევა — მკითხველი ცარიელ ან ნახევარ ფაილს ვერასდროს ხედავს.
            // თუ საქაღალდეში ახალი ფაილის შექმნა არ შეიძლება (უფლებები) — პირდაპირ არსებულ ფაილში (25 ბაიტი, ერთი ჩაწერა).
            $tmp = $f . '.' . getmypid() . '.tmp';
            if (@file_put_contents($tmp, $v) !== false) {
                @chmod($tmp, 0664);
                if (@rename($tmp, $f)) {
                    return;
                }
                @unlink($tmp);
            }
            @file_put_contents($f, $v, LOCK_EX);
        } catch (\Throwable $e) {
            // სიგნალი დამხმარეა — მისი შეცდომა შეტყობინების გაგზავნას არ უნდა აჩერებდეს
        }
    }
}
