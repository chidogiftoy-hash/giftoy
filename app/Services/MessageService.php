<?php

namespace App\Services;

use App\Models\SmsHistory;

class MessageService
{
    //protected $sms;
    public function __construct()
    {
        //$this->sms = $smsoffice;
    }


    public function smsBalance()
    {
        //return config('wifisher.url').'/balance';
        $curl = curl_init();

        curl_setopt_array($curl, array(
            CURLOPT_URL => config('wifisher.url').'/balance',
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_ENCODING => '',
            CURLOPT_MAXREDIRS => 10,
            CURLOPT_TIMEOUT => 0,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
            CURLOPT_CUSTOMREQUEST => 'GET',
            CURLOPT_HTTPHEADER => array(
                'api-key: '.config('wifisher.key')
            ),
        ));

        $response = curl_exec($curl);
        $json = json_decode($response,true);
        curl_close($curl);

        return $json['data']['sms_balance'];
    }

    function myUrlEncode($arr) {
        $res = '';
        foreach($arr as $k=>$v) {
            $res .= $k .'='. urlencode($v) .'&';
        }
        return substr($res, 0, -1);
    }

    public function sms($destination, $text)
    {
        preg_match_all('!\d+!', $destination, $matches);
        $to = implode($matches[0]);

        if (substr($to, 0, 3) != '995') {
            $to = '995' . $to;
        }
        $myvars = array(
            'to'         => $to,
            'text'       => $text,
            'service_id' => 2832,
            'client_id'  => 1023,
            'password'   => 'dYQ15X65GT',
            'username'   => 'Giftoy',
            'utf' => 1,
            'result' => 'json'
        );

        $file = file_get_contents('http://bi.msg.ge/sendsms.php?' . $this->myUrlEncode($myvars));
        $json = json_decode($file,true);
//        info($json);
        if($json['code'] == 0 && $json['code_description'] == 'Request success'){
            SmsHistory::create([
                'phone' => $to,
                'message_id' => $json['message_id'],
                'message' => $text
            ]);
        }
        
        return $file;
    }

    function errorSendTelegram($exception)
    {
        $botToken = '1290501868:AAEHh4XABNQKrzs2y4yyf5pItRBiy0yDbgc';
        $website = "https://api.telegram.org/bot" . $botToken;
        $params = [
            'chat_id' => 995786504,
            'text' => "Checking: $exception",
        ];
        $ch = curl_init($website . '/sendMessage');
        curl_setopt($ch, CURLOPT_HEADER, false);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
        curl_setopt($ch, CURLOPT_POST, 1);
        curl_setopt($ch, CURLOPT_POSTFIELDS, ($params));
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
        curl_exec($ch);
        curl_error($ch);
        curl_close($ch);
    }

    /**
     * შესვლის SMS-ის ტექსტი. $bound=true — ბოლო ხაზზეა „@giftoy.ge #კოდი“: ამ ხაზით iPhone და Android კოდს
     * giftoy.ge-ს ველში თვითონ სვამენ. $bound=false — ერთხაზიანი ტექსტი (09.12-დან; მაშინ ორხაზიანი ოპერატორთან არ დადიოდა).
     */
    public function verificationText($code, $bound = false)
    {
        return $bound
            ? "თქვენი კოდია: ".$code."\n\n@giftoy.ge #".$code
            : "giftoy.ge შესვლის ვერიფიკაციის კოდი: ".$code;
    }

    public function verificationSms($tel, $bound = false)
    {
        // 4-ნიშნა კოდი კრიპტოგრაფიული შემთხვევითობით (2026-12-08; ადრე rand())
        $verificationCode = random_int(1000, 9999);
        session()->put('verification_tel',$tel);
        session()->put('verification_code',$verificationCode);
        // 2026-12-09: ძველი ფორმატი („…\n\n@giftoy.ge #კოდი“) ოპერატორთან აღარ დადიოდა — იგივე სტილი, რაც მიღწევად SMS-ებს აქვს
        $text = $this->verificationText($verificationCode, $bound);
        try {
            $reference = 'verify-'.time();

           $response = $this->sms($tel,$text);
            // $response = ['status' => 0,'code' => $verificationCode];
            /* if (g($response,'ErrorCode') == 0){
                 preg_match_all('!\d+!', $user->tel, $matches);
                 $to = implode($matches[0]);

                 if (substr($to, 0, 3) != '995') {
                     $to = '995' . $to;
                 }

                 SmsHistory::create([
                     'phone' => $to,
                     'reference' => $reference
                 ]);
             }else{
                 errorSendTelegram(g($response,'ErrorCode'));
             }*/
            return json_decode($response,true);
        } catch (\Exception $exception){
            errorSendTelegram($exception->getMessage());
            // Log::error($exception->getMessage());
        }
    }

    public function email($email, $sender, $text)
    {
        try {
            \Mail::send('vendor.notifications.send_email_to_user',
                array(
                    'text' => $text,
                ), function($message) use ($sender, $email)
                {
                    $message->from($sender, env('APP_NAME'));
                    $message->subject('წერილი '.env('APP_NAME').' -დან');
                    $message->to($email);
                });
        } catch (\Throwable $th) {
            //throw $th;
        }
    }

}
