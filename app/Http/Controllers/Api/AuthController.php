<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Mail;
use App\Services\MessageService;
use App\Services\InfinatiIntegrationService;
use Carbon\Carbon;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'pid' => 'required',
            'password' => 'required'
        ]);

        if (Auth::attempt($request->only('pid', 'password'))) {
            return response()->json(Auth::user(), 200);
        }

        throw ValidationException::withMessages([
            'email' => ['The provided credentials are incorrect.']
        ]);
    }

    public function logout()
    {
        Auth::logout();
    }


    public function login_token(Request $request)
    {
        $request->validate([
            'email' => 'required',
            'password' => 'required',
            'device_name' => ''
        ]);

        $user = User::where(['email' => $request->email])->orWhere('personal_num', $request->email)
            ->first();
        //return $user;
        if (! $user || ! Hash::check($request->password, $user->password)) {
            /*  throw ValidationException::withMessages([
                  'email' => ['The provided credentials are incorrect.'],
              ]);*/
            return response()->json(['email' => ['The provided credentials are incorrect.']], 404);
        }
        $device_name = 'mobile';
        return ['user' => $user, 'access_token' => $user->createToken($device_name)->plainTextToken];
        return $user->createToken($device_name, $user->getRoles())->plainTextToken;
    }

    public function loginSendCode(Request $request,MessageService $messageService)
    {
        $user = User::where('tel','like', '%' . $request->phone . '%')->first();
        if($user){
            $verificationCode = rand(1000, 9999);
            $text = "ერთჯერადის კოდი: ".$verificationCode;
            $result = $messageService->sms($user->tel,$text);
            return jsonResponse(['status' => 0,'code' => $verificationCode]);
        }
        return jsonResponse(['status' => 1]);
    }

    public function loginCodeVerify(Request $request,MessageService $messageService)
    {
        $user = User::where('tel','like', '%' . $request->phone . '%')->first();
        $device_name = 'mobile';
        if($user){
            return ['user' => $user, 'access_token' => $user->createToken($device_name)->plainTextToken];
        }
        return jsonResponse(['status' => 1]);
    }


    public function logout_token(Request $request)
    {
        $user = $request->user();

        if ($user) {
            $user->tokens()->delete();
        }

        // return response()->json(['error' => $user ? 'User' : "NOne"]);
    }

    public function register(Request $request,InfinatiIntegrationService $infinatiIntegrationService){
        // info($request->all());
        $data = $request->all();
        // return $data;
        $promoCode = User::where('promo_code', $data['promo_code'])->first();
        $promoCodeId = 9;
        if($promoCode){
            $promoCodeId = $promoCode->id;
        }
        
        $user = User::create([
            'parent_user_id' => $promoCodeId,
            'promo_code' => $this->generatePromoCode(),
            'name' => $data['name'],
            'surname' => $data['surname'],
            // 'city_id' => $data['city_id'],
            'personal_num' => $data['personal_num'],
            // 'birthdate' => Carbon::parse($data['birthDate'])->format('Y-m-d'),
            'tel' => $data['tel'],
            'email' => $data['email'],
            'profile_finished' => 1,
            // 'device_os' => $data['device'],
            // 'address' => $data['address'],
            'password' => Hash::make($request->password),
        ]);
        $user->assignRole(4);
        $infinatiIntegrationService->saveCustomer($user);
        $device_name = 'mobile';
        return ['status' => 0,'user' => $user, 'access_token' => $user->createToken($device_name)->plainTextToken];
    }

    public function changePassword(Request $request)
    {
        $user = $request->user();
        // return $request->all();
        if (Hash::check($request->current_password, $user->password)) {
            if (!Hash::check($request->input('password'), $user->password)) {
                $user->update(['password' =>  Hash::make($request->input('password'))]);

                return jsonResponse(['status' => 0]);
            } else {
                return jsonResponse(['status' => 1]);
            }
        }

        return jsonResponse(['status' => 2,'user' => $user]);
    }

    public function autoResetPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email|exists:users,email'
        ]);

        // Find the user by email
        $user = User::where('email', $request->email)->first();

        // Generate a random password
        $newPassword = Str::random(6); // Adjust length as needed

        // Update the user's password (hashed)
        $user->password = Hash::make($newPassword);
        $user->save();

        // Send email with the new password
        info(Mail::send('email.password-auto-reset', ['password' => $newPassword, 'user' => $user], function($message) use ($user) {
            $message->to($user->email);
            $message->subject('Your New Password');
        }));

        return response()->json(['message' => 'A new password has been sent to your email address.'], 200);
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
