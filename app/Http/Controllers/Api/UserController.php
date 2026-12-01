<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\User;
use Illuminate\Http\Request;
use App\Services\MessageService;
use Illuminate\Support\Facades\Hash;
use App\Services\InfinatiIntegrationService;

class UserController extends Controller
{
    public function updateUser(Request $request,InfinatiIntegrationService $infinatiIntegrationService)
    {
        $data = $request->all();
        $user = apiUser();
        $data['tel'] = $request->phone;
        $user->update($data);
        $customerId = $infinatiIntegrationService->getCustomer($user->personal_num)->Result[0]->OrgID;
        $customerData = $user;
        $customerData['OrgID'] = $customerId;
        
        $infinatiIntegrationService->updateCustomer($customerData);
        
        return jsonResponse(['status' => 0]);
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

    public function invitedUsers()
    {
        $users = User::where('parent_user_id',apiUser()->id)->count();
        return jsonResponse($users);
    }

    public function deleteAccount()
    {
        info(apiUser()->id);
    }
}
