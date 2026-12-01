<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Http;
use Carbon\Carbon;

class InfinatiIntegrationService
{
    public function __construct()
    {
        $this->http = Http::withoutVerifying()->withOptions(['base_uri' => 'http://93.177.157.189:8385/infapi/']);
    }

    public function getCategories()
    {
        $response = $this->http->get('api.ashx?p=1064&o=18');

        return $response;
    }

    public function getGroups()
    {
        $response = $this->http->get('api.ashx?p=1064&o=14');

        return $response;
    }

    public function getStocks()
    {
        $response = $this->http->get('api.ashx?p=1091&o=');

        return $response;
    }

    public function getProducts()
    {
        $response = $this->http->get('api.ashx?p=1068&o=');

        return $response->object();
    }

    public function getUsers()
    {
        $response = $this->http->get('api.ashx?p=1045&o=');

        return $response->object();
    }

    public function getCustomers()
    {
        $response = $this->http->get('api.ashx?p=1032&o=');

        return $response->object();
    }

    public function getCustomer($personalNum)
    {
        $response = $this->http->asForm()->post('api.ashx?p=1032&o=',['Filter' => $personalNum]);

        return $response->object();
    }

    public function getOrderData($docId)
    {
        $response = $this->http->timeout(120)->get('api.ashx?p=1339&o='.$docId);

        return $response->object();
    }

    public function getProductStocks($productId)
    {
        $response = $this->http->get('api.ashx?p=1801&o='.$productId);
        return $response;
    }

    public function getUserOrders()
    {
        $customerFormatted = [
            'DateFrom' => Carbon::yesterday()->format('Y-m-d'),
            'DateTo' => Carbon::yesterday()->format('Y-m-d'),
            'ByDate' => true,
            'ByCustomer' => true,
            'ByDoc' => true,
            'ByGoods' => true
        ];
        $response = $this->http->asForm()->post('api.ashx?p=1824&u=103&o=',$customerFormatted);
        return $response->object();
    }

    public function inventorySearch($docId,$barcode)
    {
        $customerFormatted = [
            'BarCode' => $barcode,
        ];
        $response = $this->http->asForm()->post('api.ashx?p=1501&o='.$docId,$customerFormatted);
        return $response->object();
    }

    public function getCard($cardNumber)
    {
        $customerFormatted = [
            'CardID' => $cardNumber.'_x',
        ];
        $response = $this->http->asForm()->post('api.ashx?p=1309&o=2',$customerFormatted);
        return $response->object();
    }

    public function updateInventory($docId,$id,$productId,$qty,$cost)
    {
        $customerFormatted = [
            'ItemID' => $id,
            'GoodsAccID' => $productId,
            'QuantityT' => $qty,
            'CostA' => $cost,
            'UserID' => currentUser()->user_id,
            'Edited' => Carbon::now()->format('Y-m-d H:i'),
        ];
        // return $customerFormatted;
        $response = $this->http->asForm()->post('api.ashx?p=1459&o='.$docId,$customerFormatted);
        return $response->object();
    }

    public function saveOrder($order,$items)
    {
        $data = [
            'Header' => [
                'StockID' => $order['stock_id'],
                'FormDateA' => $order['date'],
                'FormDateB' => $order['date'],
                'DocNumberA' => '',
                'AccountA' => $order['client_acc_id'],
                'ListA' => '',
                'Note' => 'TEST',
                'StatusA' => '0',
                'WithCommit' => 'False',
            ],
            'Item' => $items,
        ];
        info($data);
        // $response = $this->http
        //             ->post('api.ashx?p=1139&o=0',$data);
        // info($response);
        // $response = $response->object();

        // if($response->Successed == true){
        //     $res = $this->assignCustomer($response->ResultId,$customer['personal_num']);
        //     if($res){
        //         User::findOrFail($customer['id'])->update(['acc_id' => $res]);
        //     }
        //     // return $response;
        // }
    }

    public function saveCustomer($customer)
    {
        $apiUrl = 'http://93.177.157.189:8385/infapi/api.ashx?p=1031&o=';

        // Prepare the request data
        $customerFormatted = [
            'OrgTaxID' => $customer['personal_num'],
            'OrgNameJ' => $customer['full_name'],
            'OrgNameF' => $customer['full_name'],
            'OrgAddressJ' => $customer['address'],
            'OrgAddressF' => $customer['address'],
        ];

        $response = $this->http->asForm()
                    ->post($apiUrl, $customerFormatted);
        // info($response);
        $response = $response->object();

        if($response->Successed == true){
            $res = $this->assignCustomer($response->ResultId,$customer['personal_num']);
            if($res){
                User::findOrFail($customer['id'])->update(['acc_id' => $res]);
            }
            // return $response;
        }
    }

    public function updateCustomer($customer)
    {
        $apiUrl = 'http://93.177.157.189:8385/infapi/api.ashx?p=1031&o='.$customer['OrgID'];

        // Prepare the request data
        $customerFormatted = [
            // 'OrgCode' => $customer['OrgID'],
            'OrgTaxID' => $customer['personal_num'],
            'OrgNameJ' => $customer['full_name'],
            'OrgNameF' => $customer['full_name'],
            'OrgAddressJ' => $customer['address'],
            'OrgAddressF' => $customer['address'],
        ];

        $response = $this->http->asForm()
                    ->post($apiUrl, $customerFormatted);
        // info($customerFormatted);
        // info($response);
        $response = $response->object();
        if($response->Successed == true){
            return $response;
        }

    }

    public function assignCustomer($orgId,$personalNum){
        $customerFormatted = [
            'AccID' => 389134
        ];
        $customerFormatted1 = [
            'CardTypeID' => 656503,
            'CardOwnerID' => $orgId,
            'CardID' => $personalNum
        ];
        $customerFormatted2 = [
            'CardTypeID' => 1899238,
            'CardOwnerID' => $orgId,
            'CardID' => $personalNum.'_x'
        ];
        $apiUrl = 'http://93.177.157.189:8385/infapi/api.ashx?p=1063&o='.$orgId;
        $response = $this->http->asForm()
                    ->post($apiUrl, $customerFormatted);

        $apiUrl1 = 'http://93.177.157.189:8385/infapi/api.ashx?p=1306';
        $response1 = $this->http->asForm()
                    ->post($apiUrl1, $customerFormatted1);

        $apiUrl2 = 'http://93.177.157.189:8385/infapi/api.ashx?p=1306';
        $response2 = $this->http->asForm()
                    ->post($apiUrl2, $customerFormatted2);

        // info($response2);
        // info($response1);
        $response = $response->object();
        if($response->Successed == true){
            if(isset($response->Result[0])){
                return $response->Result[0]->AccID;
            }
            // return $response;
        }
    }
}
