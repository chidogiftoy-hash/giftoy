<?php

namespace App\Services;

use App\Models\BogPayLog;
use App\Models\BogPayTransaction;
use App\Models\User;
use App\Models\CustomerBonus;
use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;
use GuzzleHttp\Client;
use App\Services\MessageService;

class BogPayService
{
    protected $token = null;
    protected $units = [];
    protected $currency = 'GEL';
    protected $payment_method = [];
    protected $loan_config = [];
    protected $model_id = null;
    protected $model_type = '';
    protected $messageService;

    public function __construct(MessageService $messageService)
    {
        $token = $this->token();
        $this->debug = config('bogpay.debug');
        $this->messageService = $messageService;
    }

    public function token(){
        $clientId = config('bogpay.client_id');
        $secretKey = config('bogpay.client_secret');
//        return $secretKey;
        $url = 'https://oauth2.bog.ge/auth/realms/bog/protocol/openid-connect/token';
        $authorization = 'Basic ' . base64_encode($clientId . ':' . $secretKey);
        $request = $this->postRequest($url, [
            'grant_type' => 'client_credentials',
        ], $authorization);
        $this->token = $request['access_token'];
        return $this->token;
    }

    public function setBasket(int $quantity, float $unitPrice, string $productId)
    {
        return [
            'quantity' => $quantity,
            'unit_price' => $unitPrice,
            'product_id' => $productId
        ];
    }

    public function setCurrency(string $currency)
    {
        $this->currency = $currency;
        return $this;
    }

    public function paymentMethod(array $data = [])
    {
        $this->payment_method = $data;
        return $this;
    }

    public function loanConfig(array $data = [])
    {
        $this->loan_config = [
            'loan' => $data
        ];
        return $this;
    }

    public function purchaseUnits(float $amount = 1,array $basket = [])
    {
        $this->units = [
            'currency' => $this->currency,
            'total_amount' => $amount,
            'basket' => $basket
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
        $url = config('bogpay.url').'/ecommerce/orders';
        $request = $this->postRequest($url, [
            'callback_url' => config('bogpay.callback_url'),
            'purchase_units' => $this->units,
            'redirect_urls' => [
                'fail' => url('user/dashboard'),
                'success' => url('user/dashboard'),
            ],
            'payment_method' => $this->payment_method,
        ], null, 'json');
        $link = collect($request['_links'])['redirect']['href'];
        $this->logTransactionCreate([
            'amount' => $this->units['total_amount'],
            'order_id' => $request['id'],
            'status' => 'created'
        ]);
        if ($this->debug){
            BogPayLog::create([
                'order_id' => $request['id'],
                'message' => 'Starting Transaction id: '.$request['id'],
                'payload' => json_encode($request)
            ]);
        }
        return redirect()->to($link);
    }

    public function mobileOrder()
    {
        $url = config('bogpay.url').'/ecommerce/orders';
        $request = $this->postRequest($url, [
            'callback_url' => config('bogpay.callback_url'),
            'purchase_units' => $this->units,
            'redirect_urls' => [
                'fail' => url('api/finish_pay'),
                'success' => url('api/finish_pay'),
            ],
            'payment_method' => $this->payment_method,
        ], null, 'json');
        $link = collect($request['_links'])['redirect']['href'];
        $this->logTransactionCreate([
            'amount' => $this->units['total_amount'],
            'order_id' => $request['id'],
            'status' => 'created'
        ]);
        if ($this->debug){
            BogPayLog::create([
                'order_id' => $request['id'],
                'message' => 'Starting Transaction id: '.$request['id'],
                'payload' => json_encode($request)
            ]);
        }
        return $link;
    }

    public function refund($orderId,$amount)
    {
        $url = config('bogpay.url').'/payment/refund/'.$orderId;
        $request = $this->postRequest($url, [
            'amount' => $amount,
        ], null, 'json');
        return $request;
        return redirect()->to($link);
    }

    public function transactionMark($data = [])
    {
        $body = $data;
        $isPaid = 0;
        if ($data['order_status']['key'] == 'completed'){
            $isPaid = 1;
        }
        $bogTransaction = BogPayTransaction::where('order_id',$data['order_id'])->first();
        if($bogTransaction){
            // return $bogTransaction;
            if($bogTransaction->is_paid == 0){
                $orderId = '';
                $userTel = '';
                if($bogTransaction->model && $bogTransaction->model->payment_status == 1){
                    $orderId = $bogTransaction->model->order_number;
                    $user = User::findOrFail($bogTransaction->model->user_id);
                    $userTel = $user->tel;
                    $totalPrice = $bogTransaction->amount;
                    $bogTransaction->model->update([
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
                
                $amount = $bogTransaction->amount;
                $bogTransaction->update([
                    'status' => $body['order_status']['key'],
                    'is_paid' => $isPaid,
                    'completed_at' => ($isPaid == 1) ? Carbon::now() : null
                ]);
                if($isPaid == 1 && $bogTransaction->model){
                    $this->messageService->sms('577117511','შემოვიდა შეკვეთა, შეკვეთის ID: '.$orderId.' თანხა: '.number_format($amount,2).' ლარი');
                    $this->messageService->sms($userTel,'თქვენი შეკვეთა ('.$orderId.') მიღებულია');
                }
            }
        }
        
        if ($this->debug){
            BogPayLog::create([
                'order_id' => $data['order_id'],
                'message' => 'Transaction Marked id: '.$body['order_id'],
                'payload' => json_encode($data)
            ]);
        }
        return true;
    }

    public function orderDetail(string $orderId)
    {
        $url = config('bogpay.url').'/receipt/'.$orderId;
        return $this->getRequest($url);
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
        BogPayTransaction::create([
            'locale' => 'ka',
            'model_id' => $this->model_id,
            'model_type' => $this->model_type,
            'amount' => $data['amount'],
            'status' => $data['status'],
            'order_id' => $data['order_id']
        ]);
    }
}
