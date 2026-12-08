<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\SmsHistory;
use Carbon\Carbon;

class AdminMessageController extends Controller
{
    public function smsHistories(){
      return view('admin.pages.sms_histories');
    }

    public function getSmsHistoriesAjax(Request $request)
    {
        if ($request->ajax()){
            $query = SmsHistory::query();
            return Datatables()->of($query)
                ->addIndexColumn()
                ->addColumn('formatted_message', function ($data) {
                    $text = e($data->message);
                    // ერთჯერადი კოდები სიაში არ ჩანს
                    $text = preg_replace('/((?:კოდი|კოდია|code|OTP)[^0-9]{0,25})\d{3,8}/iu', '$1•••', $text);
                    $text = preg_replace('/(@[\w.\-]+\s+#)\d{3,8}/u', '$1•••', $text);

                    // Regex to convert URLs to clickable links
                    $textWithLinks = preg_replace(
                        '/(https?:\/\/[^\s]+)/',
                        '<a href="$1" target="_blank">$1</a>',
                        $text
                    );

                    return $textWithLinks;
                })
                ->addColumn('formatted_date', function ($data) {
                    return Carbon::parse($data->created_at)->format('d.m.Y H:i');
                })
                ->rawColumns(['formatted_date','formatted_message'])
                ->make(true);
        }else{
            abort(404);
        }
    }
}
