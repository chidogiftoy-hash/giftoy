<?php


namespace App\Services;

use App\Models\City;
use Carbon\Carbon;
use Illuminate\Support\Facades\Http;


class DelivoService
{
    private $token;

    public function token(){
        $curl = curl_init();
        curl_setopt_array($curl, array(
        CURLOPT_URL => 'https://public.api.portal.delivo.ge/v1/auth/token/',
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_ENCODING => '',
        CURLOPT_MAXREDIRS => 10,
        CURLOPT_TIMEOUT => 0,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
        CURLOPT_CUSTOMREQUEST => 'POST',
        CURLOPT_POSTFIELDS =>'{
            "email": "giftoy.ge@gmail.com",
            "password": "NTVHaWZ0b3k1NQ=="
        }',
        CURLOPT_HTTPHEADER => array(
            'accept: application/json',
            'Content-Type: application/json'
        ),
        ));

        $response = curl_exec($curl);

        curl_close($curl);
        // echo $response;
        $json = json_decode($response,true);
        // $this->token = $json['id_token'];
        return $json['id_token'];
    }

    public function send(array $arr)
    {
        $token = $this->token();
        // return $arr;
        $data = [
            'recipient' => [
                'first_name' => $arr['recipient_name'],
                'last_name' => $arr['recipient_last_name'],
                'organization_name' => '',
                'gov_number' => '',
                'phone' => $arr['recipient_phone'],
                'address' => $arr['recipeint_address'],
                'is_individual_person' => true,
                'post_office_guid' => null,
            ],
            'description' => 'შეკვეთა',
            'client_custom_attribute' => '',
            'post_office_sender_guid' => null,
            'departure_city_id' => currentUser()->stock->delivo_city_id,
            'destination_city_id' => $arr['destination_city_id'],
            'sender_address' => currentUser()->stock->address,
            'sending_documents' => false,
            'payment_by_recipient' => 'false',
            'estimated_cost' => $arr['cod'] == true ? $arr['total_price'] : 0,
            'delivery_cost' => 0,
            'fragile' => 0,
            'cod' => $arr['cod'],
            'cod_by_recipient' => false,
            'cod_commission_amount' => 0,
            'insurance_cost' => 0,
            'insured' => 0,
            'dimensions' => [
                'length' => 0,
                'width' => 0,
                'height' => 0
            ],
            'weight' => '2'
        ];
        $data_string = json_encode($data);
        $ch = curl_init('https://public.api.portal.delivo.ge/v1/orders/');
        curl_setopt_array($ch, array(
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $data_string,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => array(
                'accept: application/json',
                'Content-Type: application/json',
                'Authorization: Bearer '.$token
            ))
        );
        $server_output = curl_exec($ch);
        curl_close($ch);
        // info($server_output);
        return json_decode($server_output,true);
    }

    public function orderDetail($tracking)
    {
        $token = $this->token();
        // return $token;
        $curl = curl_init();

        curl_setopt_array($curl, array(
        CURLOPT_URL => 'https://public.api.portal.delivo.ge/v1/orders/'.$tracking.'/?lang=ka',
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_ENCODING => '',
        CURLOPT_MAXREDIRS => 10,
        CURLOPT_TIMEOUT => 0,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
        CURLOPT_CUSTOMREQUEST => 'GET',
        CURLOPT_HTTPHEADER => array(
    'accept: application/json',
    'Content-Type: application/json',
    'Authorization: Bearer '.$token
  ),
        ));

        $response = curl_exec($curl);
        curl_close($curl);
        $json = json_decode($response,true);
        return $json;
    }
  	
  	public function orderSticker($tracking)
    {
        $token = $this->token();
        $customFields = [
            'tracking_codes' => [$tracking]
        ];
        $response = Http::withToken($token)->post('https://public.api.portal.delivo.ge/v1/orders/stickers/?format=json',$customFields);
        if ($response->successful() && $response->header('Content-Type') == 'application/pdf') {
            $pdfContent = $response->body();

            return response($pdfContent)
                    ->header('Content-Type', 'application/pdf')
                    ->header('Content-Disposition', 'inline; filename="filename.pdf"');
        } else {
            // Handle error
            return response()->json(['error' => 'Unable to retrieve PDF'], 500);
        }
    }

    public function fetchCities()
    {
        $token = $this->token();
        $response = Http::withToken($token)->post('https://public.api.portal.delivo.ge/v1/cities');
        if ($response->successful()) {
            $json = $response->json();
            // return count($json);
            foreach($json as $data){
                $city = City::where('city_ka',$data['name_ka']);
                if($city){
                    $city->update(['delivo_id' => $data['id']]);
                }else{
                    echo $data['name_ka'].' <Br>';
                }
            }
        } else {
            // Handle error
            return response()->json(['error' => 'Unable to retrieve PDF'], 500);
        }
    }
}