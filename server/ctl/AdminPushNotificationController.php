<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class AdminPushNotificationController extends Controller
{
    public function index()
    {
        return view('admin.pages.push_notifications');
    }

    public function send(Request $request)
    {
        $pushTokens = \App\Models\PushToken::all();
        
        foreach($pushTokens as $pushToken){
            $response = \Illuminate\Support\Facades\Http::post('https://exp.host/--/api/v2/push/send', [
                'to' => $pushToken->token,
                'title' => 'Giftoy',
                'body' => $request->text,
                'sound' => 'default',
                'priority' => 'high',
                // 'data' => [
                //     'image' => 'https://giftoy.ge/assets/images/home_slider_1.png',
                // ],
            ]);
        }
        
        return redirect()->back()->with('success','PUSH შეტყობინება წარმატებით გაიგზავნა!');
    }
}
