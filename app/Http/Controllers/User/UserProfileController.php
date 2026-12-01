<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\City;
use Illuminate\Http\Request;
use Illuminate\View\View;
use Illuminate\Support\Facades\Hash;
use App\Services\InfinatiIntegrationService;
use Illuminate\Support\Facades\Storage;

class UserProfileController extends Controller
{

    public function changePassword()
    {
        return view('user.change-password');
    }

    public function updatePassword(Request $request)
    {
        $request->validate([
            'current_password' => 'required',
            'password' => 'required|string|min:8|confirmed',
            'password_confirmation' => 'required',
        ]);

        $user = currentUser();

        if (!Hash::check($request->current_password, $user->password)) {
            return back()->with('error', 'მიმდინარე პაროლი არასწორია');
        }

        $user->update(['password' => Hash::make($request->password)]);

        return redirect()->back()->with('success', 'პაროლი წარმატებით განახლდა!');
    }


    public function profile(): View
    {
        $cities = City::all();
        return view('user.profile',compact('cities'));
    }

    public function updateProfile(
        Request $request,
        InfinatiIntegrationService $infinatiIntegrationService
    ) {
        $user = currentUser();

        // პროფილის ფოტოს ვალიდაცია
        $request->validate([
            'profile_photo' => [
                'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:5120', // 5 MB
            ],
        ]);

        // ფორმიდან მონაცემების მიღება (ფაილის გარეშე)
        $data = $request->except(['profile_photo', 'password']);

        // პაროლის განახლება მხოლოდ პირველადი შევსებისას
        if ($user->profile_finished == 0 && $request->filled('password')) {
            $data['password'] = Hash::make($request->password);
            $data['profile_finished'] = 1;
        }

        // პროფილის ფოტოს ატვირთვა
        if ($request->hasFile('profile_photo')) {

            $oldPhoto = $user->profile_photo;

            // ახალი ფოტოს შენახვა
            $path = $request->file('profile_photo')
                ->store('profiles', 'public');

            // მონაცემებში დამატება
            $data['profile_photo'] = $path;
        }

        // მომხმარებლის მონაცემების განახლება
        $user->update($data);

        // ძველი ფოტოს წაშლა წარმატებული განახლების შემდეგ
        if (
            isset($path) &&
            !empty($oldPhoto) &&
            Storage::disk('public')->exists($oldPhoto)
        ) {
            Storage::disk('public')->delete($oldPhoto);
        }

        // Infinati-ის მომხმარებლის მოძიება
        $customerResponse = $infinatiIntegrationService
            ->getCustomer($user->personal_num);

        $customerId = $customerResponse->Result[0]->OrgID;

        // გარე სისტემისთვის მომხმარებლის მონაცემები
        $customerData = $user->toArray();
        $customerData['OrgID'] = $customerId;

        // Infinati-ში ინფორმაციის განახლება
        $infinatiIntegrationService->updateCustomer($customerData);

        return redirect()
            ->back()
            ->with(
                'success',
                'მომხმარებლის ინფორმაცია წარმატებით განახლდა!'
            );
    }
}
