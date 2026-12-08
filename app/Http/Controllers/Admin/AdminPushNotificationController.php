<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class AdminPushNotificationController extends Controller
{
    public function index()
    {
        $recipients = \App\Models\PushToken::query()->count();

        return view('admin.pages.push_notifications', compact('recipients'));
    }

    public function send(Request $request)
    {
        $request->validate([
            'text' => ['required', 'string', 'min:3', 'max:500'],
        ], [
            'text.required' => 'ტექსტი ცარიელია.',
            'text.min' => 'ტექსტი ძალიან მოკლეა.',
            'text.max' => 'ტექსტი 500 სიმბოლოზე გრძელია.',
        ]);

        $sent = 0;
        // Expo ერთ მოთხოვნაში 100 შეტყობინებამდე იღებს — სათითაო მოთხოვნის ნაცვლად ვაგზავნით ჯგუფებად
        \App\Models\PushToken::query()->select(['id', 'token'])->chunkById(100, function ($tokens) use ($request, &$sent) {
            $messages = [];
            foreach ($tokens as $pushToken) {
                if (!$pushToken->token) {
                    continue;
                }
                $messages[] = [
                    'to' => $pushToken->token,
                    'title' => 'Giftoy',
                    'body' => $request->text,
                    'sound' => 'default',
                    'priority' => 'high',
                ];
            }
            if (!$messages) {
                return;
            }
            try {
                \Illuminate\Support\Facades\Http::timeout(20)->post('https://exp.host/--/api/v2/push/send', $messages);
                $sent += count($messages);
            } catch (\Throwable $e) {
                report($e);
            }
        });

        return redirect()->back()->with('success', 'PUSH შეტყობინება გაიგზავნა ' . $sent . ' მოწყობილობაზე.');
    }
}
