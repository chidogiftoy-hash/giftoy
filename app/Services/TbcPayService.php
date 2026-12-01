<?php

namespace App\Services;

use App\Models\BogPayLog;
use App\Models\BogPayTransaction;
use App\Models\User;
use App\Models\CustomerBonus;
use App\Models\TbcPayTransaction;
use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;
use GuzzleHttp\Client;
use App\Services\MessageService;

class TbcPayService
{
    protected $token = null;
    protected $amount = [];
    protected $currency = 'GEL';
    protected $payment_methods = [];
    protected $loan_config = [];
    protected $model_id = null;
    protected $model_type = '';

    public function __construct(MessageService $messageService)
    {
        $token = $this->token();
        $this->debug = config('tbc.debug');
        $this->messageService = $messageService;
    }

    public function token(){
        $cliendId = config('tbc.client_id');
        $clientSecret = config('tbc.client_secret');
        $ch = curl_init();

        curl_setopt($ch, CURLOPT_URL, config('tbc.url').'/tpay/access-token');
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
        curl_setopt($ch, CURLOPT_POST, 1);
        curl_setopt($ch, CURLOPT_POSTFIELDS, "client_Id=$cliendId&client_secret=$clientSecret");

        $headers = array();
        $headers[] = 'Content-Type: application/x-www-form-urlencoded';
        $headers[] = 'Apikey: '.config('tbc.api_key');
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);

        $response = curl_exec($ch);

        curl_close($ch);
        $response = json_decode($response, true);
        $this->token = $response['access_token'];
        return $this->token;
    }

    public function setCurrency(string $currency = 'GEL')
    {
        $this->currency = $currency;
        return $this;
    }

    public function setPaymentMethods(array $data = [])
    {
        $this->payment_methods = $data;
        return $this;
    }

    public function setAmount(float $amount)
    {
        $this->amount = [
            'currency' => $this->currency,
            'total' => $amount,
        ];
        return $this;
    }


    public function for(Model $model = null)
    {
        $this->model_id = $model ? data_get($model, 'id') : null;
        $this->model_type = $model ? get_class($model) : null;
        return $this;
    }

    public function order()
    {
//        return $this->amount;
        $url = config('tbc.url').'/tpay/payments';
        $request = $this->postRequest($url, [
            'callbackUrl' => 'https://giftoy.ge/tbc-pay/payment-callback',
            'amount' => $this->amount,
            'returnurl' => 'https://giftoy.ge/user/dashboard',
            'userIpAddress' => \request()->ip(),
            'methods' => $this->payment_methods,
        ], null, 'json');
        $this->logTransactionCreate([
            'amount' => $this->amount['total'],
            'pay_id' => $request['payId'],
            'status' => $request['status'],
        ]);

//        if ($this->debug){
//            BogPayLog::create([
//                'order_id' => $request['id'],
//                'message' => 'Starting Transaction id: '.$request['id'],
//                'payload' => json_encode($request)
//            ]);
//        }
//        return $link;
        return redirect()->to($request['links'][1]['uri']);
    }

    public function mobileOrder()
    {
//        return $this->amount;
        $url = config('tbc.url').'/tpay/payments';
        $request = $this->postRequest($url, [
            'callbackUrl' => 'https://giftoy.ge/tbc-pay/payment-callback',
            'amount' => $this->amount,
            'returnurl' => url('api/finish_pay'),
            'userIpAddress' => \request()->ip(),
            'methods' => $this->payment_methods,
        ], null, 'json');
        $this->logTransactionCreate([
            'amount' => $this->amount['total'],
            'pay_id' => $request['payId'],
            'status' => $request['status'],
        ]);

        return $request['links'][1]['uri'];
    }

    public function transactionMark($data = [])
    {
        $body = $data;
        $orderDetail = $this->orderDetail($body['PaymentId']);
        $isPaid = 0;
        if ($orderDetail['status'] == 'Succeeded'){
            $isPaid = 1;
        }
        $tbcTransaction = TbcPayTransaction::where('pay_id',$orderDetail['payId'])->first();
        if($tbcTransaction){
            if($tbcTransaction->is_paid == 0){
                $orderId = '';
                $userTel = '';
                if($tbcTransaction->model && $tbcTransaction->model->payment_status == 1){
                    $orderId = $tbcTransaction->model->order_number;
                    $user = User::findOrFail($tbcTransaction->model->user_id);
                    $userTel = $user->tel;
                    $totalPrice = $tbcTransaction->amount;
                    $tbcTransaction->model->update([
                        'payment_status' => ($isPaid == 1) ? 2 : 1
                    ]);
                    if($isPaid == 1 && $user->parent_user_id){
                        $influencerPercent = 5;
                        $bonusBalanceInfluencer = (number_format($totalPrice, 2) * $influencerPercent) / 100;
                        $influencerBonus = $user->influencer->bonus_balance + $bonusBalanceInfluencer;
                        $user->influencer()->update(['bonus_balance' => $influencerBonus]);

                        CustomerBonus::create([
                            'user_id' => $user->parent_user_id,
                            'status' => 1,
                            'comment' => 'ბონუსის დარიცხვა ('.$bonusBalanceInfluencer.'), შეკვეთა ID: '.$orderId.', მომხმარებელი: '.$user->full_name.' - '.$user->personal_num,
                            'date' => Carbon::today(),
                        ]);
                    }
                    
                }
                $amount = $tbcTransaction->amount;
                $tbcTransaction->update([
                    'status' => $orderDetail['status'],
                    'is_paid' => $isPaid,
                    'completed_at' => ($isPaid == 1) ? Carbon::now() : null
                ]);
                if($isPaid == 1 && $tbcTransaction->model){
                    $this->messageService->sms('577117511','შემოვიდა შეკვეთა, შეკვეთის ID: '.$orderId.' თანხა: '.number_format($amount,2).' ლარი');
                    $this->messageService->sms($userTel,'თქვენი შეკვეთა ('.$orderId.') მიღებულია');
                }
            }
        }

        // if ($this->debug){
        //     BogPayLog::create([
        //         'order_id' => $data['order_id'],
        //         'message' => 'Transaction Marked id: '.$body['order_id'],
        //         'payload' => json_encode($data)
        //     ]);
        // }
        return true;
    }

    public function orderDetail(string $paymentId)
    {
        $url = config('tbc.url').'/tpay/payments/'.$paymentId;
        return $this->getRequest($url);
    }

    public function refund($payId,$amount)
    {
        $token = $this->token();
        $postFields = [
            'amount' => number_format($amount,2)
        ];
        $ch = curl_init();

        curl_setopt($ch, CURLOPT_URL, config('tbc.url')."/tpay/payments/$payId/cancel");
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
        curl_setopt($ch, CURLOPT_POST, 1);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($postFields));


        $headers = array();
        $headers[] = 'Content-Type: application/json';
        $headers[] = 'Apikey: '.config('tbc.api_key');
        $headers[] = "Authorization: Bearer " . $token;

        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);

        $response = curl_exec($ch);
        curl_close($ch);

        return json_decode($response,true);
    }

    protected function postRequest($url, array $data, string $authorization = null, string $type = 'form_params')
    {
//        return  $data;
        if (!$authorization) {
            $token = $this->requestToken($this->token);
        }

        $client = new Client();

        try {
            $params = $type === 'json' ? ['json' => $data] : ['form_params' => $data];
            $response = $client->post($url, array_merge($params, [
                'headers' => [
                    'Authorization' => $authorization ?: 'Bearer ' . $this->token,
                    'Apikey' => config('tbc.api_key'),
                ],
            ]));
        } catch (ClientException $exception) {
            $error = json_decode($exception->getResponse()->getBody());

            if (!isset($error->error_code)) {
                return $error;
            }

            abort($error->error_code, isset($error->error_message) ? $error->error_message : '');
        }

        return json_decode($response->getBody(),true);
    }

    protected function getRequest(string $url)
    {
        $token = $this->requestToken($this->token);
        $client = new Client();
        try {
            $response = $client->get($url, [
                'headers' => [
                    'Authorization' => 'Bearer ' . $token,
                    'Apikey' => config('tbc.api_key'),
                ],
            ]);
        } catch (ClientException $exception) {
            $error = json_decode($exception->getResponse()->getBody());

            if (!isset($error->error_code)) {
                return $error;
            }

            abort($error->error_code, isset($error->error_message) ? $error->error_message : '');
        }

        return json_decode($response->getBody(),true);
    }


    protected function requestToken(string $token = null): string
    {
        if (!$token) {
            $request = self::token();

            if (isset($request->access_token)) {
                return $request->access_token;
            }
        }

        return $token;
    }

    public function logTransactionCreate(array $data)
    {
        TbcPayTransaction::create([
            'model_id' => $this->model_id,
            'model_type' => $this->model_type,
            'amount' => $data['amount'],
            'currency' => $this->currency,
            'status' => $data['status'],
            'pay_id' => $data['pay_id'],
            'payment_methods' => json_encode($this->payment_methods)
        ]);
    }
}
