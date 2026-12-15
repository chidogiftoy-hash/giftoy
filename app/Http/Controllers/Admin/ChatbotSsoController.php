<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\GmFunctions;
use Illuminate\Http\Request;

/**
 * 2026-12-15: მომხმარებლის ჩატბოტის (ცალკე სისტემა, giftoy.ge/chatbot) ანალიტიკის დაფაზე გადასვლა
 * საიტის ადმინიდან, პაროლის გარეშე.
 *
 * საიტი აძლევს ერთჯერად, 2-წუთიან ხელმოწერილ საშვს (JWT HS256, aud=giftoy-chatbot); ბოტი მას ერთხელ
 * ცვლის თავის 24-საათიან ტოკენზე. საერთო გასაღები: storage/app/chatbot-sso.key (სერვერზე იქმნება,
 * git-ში არ არის, არსად ჩანს). ვის ეკუთვნის ღილაკი — ფუნქციების ცხრილი (გასაღები "chatbot").
 */
class ChatbotSsoController extends Controller
{
    /** საიტზე ბოტის ფანჯარა: off = არცერთი (ნაგულისხმევი) · old = ძველი (დეველოპერის სერვერი) · staff = ახალი გუნდისთვის · all = ახალი ყველასთვის · off = არცერთი */
    public const FILE = 'app/gt-chatbot.json';
    public const MODES = ['old', 'staff', 'all', 'off'];

    public static function mode(): string
    {
        static $m = null;
        if ($m === null) {
            $j = json_decode((string) @file_get_contents(storage_path(self::FILE)), true);
            $m = in_array($j['mode'] ?? '', self::MODES, true) ? $j['mode'] : 'off';   // ნაგულისხმევი: ბოტი არ ჩანს (ძველი ფანჯარა საიტზე უკვე გათიშული იყო)
        }
        return $m;
    }

    /** რომელი ფანჯარა ეჩვენოს ამ მნახველს: 'old' | 'new' | '' */
    public static function widgetFor($user): string
    {
        try {
            $mode = self::mode();
            if ($mode === 'off') {
                return '';
            }
            if ($mode === 'all') {
                return 'new';
            }
            if ($mode === 'staff') {   // გუნდს — ახალი; სხვებს — არაფერი
                return $user && \App\Services\Hr\HrDirectory::roleOf($user) !== null ? 'new' : '';
            }
            return 'old';
        } catch (\Throwable $e) {
            return '';
        }
    }

    /** /gt/chatbot — რეჟიმის გადართვა (მხოლოდ ადმინისტრატორი ან დირექტორი, როგორც დიზაინის ჩამრთველი) */
    public function switch(Request $request)
    {
        $user = $request->user();
        try {
            $boss = $user && \App\Services\Hr\HrDirectory::roleOf($user) === 'admin';
        } catch (\Throwable $e) {
            $boss = false;
        }
        abort_unless($boss, 403);
        if ($request->isMethod('POST')) {
            $mode = (string) $request->input('mode');
            abort_unless(in_array($mode, self::MODES, true), 422);
            $file = storage_path(self::FILE);
            $old = json_decode((string) @file_get_contents($file), true) ?: [];
            $log = array_slice(array_merge($old['log'] ?? [], [['at' => now()->toIso8601String(), 'by' => (int) $user->id, 'from' => $old['mode'] ?? 'off', 'to' => $mode]]), -50);
            file_put_contents($file, json_encode(['mode' => $mode, 'log' => $log], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX);
            return redirect('/gt/chatbot')->with('ok', 1);
        }
        $live = false;
        try {
            $live = \Illuminate\Support\Facades\Http::timeout(3)->get('http://giftoy-chatbot:8000/healthz')->ok();
        } catch (\Throwable $e) {
            $live = false;
        }
        return response()->view('gt.chatbot-switch', ['mode' => self::mode(), 'live' => $live])->header('Cache-Control', 'no-store');
    }

    public function go(Request $request)
    {
        $user = $request->user();
        abort_unless($user && GmFunctions::allowed($user, 'chatbot'), 403, 'ჩატბოტის დაფაზე წვდომა არ გაქვთ.');
        $secret = trim((string) @file_get_contents(storage_path('app/chatbot-sso.key')));
        abort_if(strlen($secret) < 32, 503, 'ჩატბოტი ჯერ არ არის დაყენებული.');

        // ბოტი ჯერ არ მუშაობს (გასაღები/პაროლი არ ჩაწერილა ან გაჩერებულია) — 502-ის ნაცვლად გასაგები გვერდი
        try {
            $alive = \Illuminate\Support\Facades\Http::timeout(3)->get('http://giftoy-chatbot:8000/healthz')->ok();
        } catch (\Throwable $e) {
            $alive = false;
        }
        if (!$alive) {
            return response()->view('gt.chatbot-off', [], 503)->header('Cache-Control', 'no-store');
        }

        $now = time();
        $b64 = fn (string $s) => rtrim(strtr(base64_encode($s), '+/', '-_'), '=');
        $head = $b64(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
        $body = $b64(json_encode([
            'sub' => (string) $user->id,
            'name' => trim((string) $user->name . ' ' . (string) ($user->surname ?? '')),
            'aud' => 'giftoy-chatbot',
            'iat' => $now,
            'exp' => $now + 120,
            'jti' => bin2hex(random_bytes(16)),
        ], JSON_UNESCAPED_UNICODE));
        $sig = $b64(hash_hmac('sha256', $head . '.' . $body, $secret, true));

        $base = rtrim((string) (config('services.chatbot.url') ?: url('/chatbot')), '/');
        return redirect()->away($base . '/dashboard#sso=' . $head . '.' . $body . '.' . $sig)
            ->header('Cache-Control', 'no-store')->header('Referrer-Policy', 'no-referrer');
    }
}
