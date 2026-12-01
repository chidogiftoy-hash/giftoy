<?php


namespace App\Services;

use App\Models\City;
use Carbon\Carbon;
use Illuminate\Support\Facades\Http;


class TrackingsGeService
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
        $token = 'cs6oT7lIT7kPyHPsdElLYcG6s0CZM43MrHxmufj1VXKQWuxbP4KLRGWMJJhVzYIBSpmlYBj0AExydk3lZ79wCFT2K7FPj7XzjXjkQUyFijfqqCo3JJyGKJi6wB8ZFWs428g2mK7C1YgQdZtgKsdtBIGVdpWOjJSMgqZEbqRHTPJBIXbBwfLiTsXLSi2QJM5M8zXo7JCzeXp2i48iIOhpxHAi9fFs8Wr89mHxGUjiBYyi100Q7jW2ckZhfDCmad2QEjaIXktkeVRvZkjFWxmPQ9IU8xcdrluTyTyRHgkIS8D2i';
        // return $arr;
        $addressData = [
            'address' => $arr['recipient_address'],
            'city_id' => $arr['recipient_city'],
            'type' => 'RECEIVER'
        ];

        $dataString1 = json_encode($addressData);
        $ch = curl_init('https://trackings.ge/api/addresses');
        curl_setopt_array($ch, array(
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $dataString1,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => array(
                'accept: application/json',
                'Content-Type: application/json',
                'Authorization: Bearer '.$token
            ))
        );
        $server_output = curl_exec($ch);
        curl_close($ch);

        $cityData = json_decode($server_output,true);
        info($cityData);
        $data = [
            'pickup_method' => 'COURIER',
            'sender_address_id' => currentUser()->stock->trackings_city_id,
            'delivery_method' => 'COURIER',
            'receiver_address_id' => $cityData['address']['id'],
            'is_individual_person' => 0,
            'sender_phone_number' => '+995706706706',
            'receiver_phone_number' => $arr['recipient_phone'],
            'receiver_name' => $arr['recipient_name'].' '.$arr['recipient_last_name'],
            'weight' => 2,

            'items_quantity' => $arr['description'],
            'payer' => 'SENDER',
            'payment_type' => "CASHLESS",
            'return_decision' => 'RETURN_TO_SENDER',
        ];
        if (!empty($arr['cod'])) {
            $data['cod'] = true;
            $data['cod_amount'] = $arr['total_price'];
        }
        $data_string = json_encode($data);
        $ch = curl_init('https://trackings.ge/api/orders');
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
        $token = 'cs6oT7lIT7kPyHPsdElLYcG6s0CZM43MrHxmufj1VXKQWuxbP4KLRGWMJJhVzYIBSpmlYBj0AExydk3lZ79wCFT2K7FPj7XzjXjkQUyFijfqqCo3JJyGKJi6wB8ZFWs428g2mK7C1YgQdZtgKsdtBIGVdpWOjJSMgqZEbqRHTPJBIXbBwfLiTsXLSi2QJM5M8zXo7JCzeXp2i48iIOhpxHAi9fFs8Wr89mHxGUjiBYyi100Q7jW2ckZhfDCmad2QEjaIXktkeVRvZkjFWxmPQ9IU8xcdrluTyTyRHgkIS8D2i';
        // return $token;
        $curl = curl_init();

        curl_setopt_array($curl, array(
        CURLOPT_URL => 'https://trackings.ge/api/orders/'.$tracking,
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
        return $json['data'];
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