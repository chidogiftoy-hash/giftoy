<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Providers\RouteServiceProvider;
use App\Models\User;
use Illuminate\Foundation\Auth\RegistersUsers;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use App\Services\InfinatiIntegrationService;
use App\Services\MessageService;

class RegisterController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    | Register Controller
    |--------------------------------------------------------------------------
    |
    | This controller handles the registration of new users as well as their
    | validation and creation. By default this controller uses a trait to
    | provide this functionality without requiring any additional code.
    |
    */

    use RegistersUsers;

    /**
     * Where to redirect users after registration.
     *
     * @var string
     */
    protected $redirectTo = RouteServiceProvider::HOME;
    protected $infinatiIntegrationService;
    protected $messageService;
    /**
     * Create a new controller instance.
     *
     * @return void
     */
    public function __construct(InfinatiIntegrationService $infinatiIntegrationService,MessageService $messageService)
    {
        $this->middleware('guest');
        $this->infinatiIntegrationService = $infinatiIntegrationService;
        $this->messageService = $messageService;
    }

    /**
     * Get a validator for an incoming registration request.
     *
     * @param  array  $data
     * @return \Illuminate\Contracts\Validation\Validator
     */
    protected function validator(array $data)
    {
        return Validator::make($data, [
            'name' => ['required', 'string', 'max:255'],
            'surname' => ['required', 'string', 'max:255'],
            'personal_num' => ['required', 'string', 'unique:users','min:11', 'max:11'],
            'tel' => ['required', 'string', 'max:255','unique:users'],
            // 'address' => [],
            // 'city_id' => [],
            // 'verification_code' => ['required', 'string', 'max:255'/*,function ($attribute, $value, $fail){
            //     if($value != session()->get('verification_code')){
            //         $fail('ვერიფიკაციის კოდი არასწორია!');
            //     }
            // }*/],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'string', 'min:4'],
            'promo_code' => [],
        ]);
    }

    /**
     * Create a new user instance after a valid registration.
     *
     * @param  array  $data
     * @return \App\Models\User
     */
    protected function create(array $data)
    {
        // $promoCode = User::where('promo_code', $data['promo_code'])->first();
        // $promoCodeId = 9;
        // if($promoCode){
        //     $promoCodeId = $promoCode->id;
        // }

        $user = User::create([
            // 'parent_user_id' => $promoCodeId,
            // 'promo_code' => $this->generatePromoCode(),
            'name' => $data['name'],
            'surname' => $data['surname'],
            // 'city_id' => $data['city_id'],
            'personal_num' => $data['personal_num'],
            'tel' => $data['tel'],
            'email' => $data['email'],
            'profile_finished' => 1,
            // 'address' => $data['address'],
            'password' => Hash::make($data['password']),
        ]);
        $user->assignRole(4);
        $this->infinatiIntegrationService->saveCustomer($user);
        // Referral link (/register?reff_id=CODE): link the new customer to the inviter. Must never block registration.
        try {
            $reff = trim((string) ($data['reff_id'] ?? request('reff_id', '')));
            if ($reff !== '' && strlen($reff) <= 32) {
                $inviter = User::where('promo_code', $reff)->where('id', '!=', $user->id)->first();
                if ($inviter) {
                    $user->forceFill(['parent_user_id' => $inviter->id])->save();
                }
            }
        } catch (\Throwable $e) {
            report($e);
        }
        // $this->messageService->sms($user->tel,'');
        return $user;

    }

    function generatePromoCode() {
        $characters = 'ABCDEFGHJKMNOPQRSTUVWXYZ123456789';
        $charactersLength = strlen($characters);
        $randomString = '';
        for ($i = 0; $i < 4; $i++) {
            $randomString .= $characters[rand(0, $charactersLength - 1)];
        }

        // call the same function if the barcode exists already
        if ($this->barcodeNumberExists($randomString)) {
            return $this->generatePromoCode();
        }

        // otherwise, it's valid and can be used
        return $randomString;
	}

    function barcodeNumberExists($number) {
        return User::where('promo_code',$number)->exists();
    }
}
