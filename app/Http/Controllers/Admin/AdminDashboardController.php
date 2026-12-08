<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Property;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;

class AdminDashboardController extends Controller
{
    public function index()
    {
        if (\App\Services\Hr\HrDirectory::roleOf(auth()->user()) !== null) { return redirect("/hr"); }
        $propertiesCount = Product::count();

        $usersCount = User::count();
        $user = User::findOrFail(currentUser()->id);
//        if(currentUser()->id == 1){
//            $user = User::findOrFail(13591);
//
//        }
//        $response = Http::withToken('YOUR_API_TOKEN')
//            ->get('hr.giftoy.ge/api/movement/'.currentUser()->personal_num);
//        $todayMovement = null;
//        if ($response->successful()) {
//            $json = $response->json();
//            if($json['status'] == 1){
//                $todayMovement = $json['start_date'];
//            }
//            // Now you can use $users
//        }
//
//
//        $response = Http::withToken('YOUR_API_TOKEN')
//            ->get('hr.giftoy.ge/api/working_schedule/'.currentUser()->personal_num);
//        $workingSchedule = null;
//        if ($response->successful()) {
//            $json = $response->json();
//            if($json['status'] == 1){
//                $workingSchedule = $json['data'][0];
//            }
//            // Now you can use $users
//        }
//
//        $dayTranslations = [
//            'MONDAY'    => 'ორშაბათი',
//            'TUESDAY'   => 'სამშაბათი',
//            'WEDNESDAY' => 'ოთხშაბათი',
//            'THURSDAY'  => 'ხუთშაბათი',
//            'FRIDAY'    => 'პარასკევი',
//            'SATURDAY'  => 'შაბათი',
//            'SUNDAY'    => 'კვირა',
//        ];
        // return $workingSchedule;

        return view('admin.pages.dashboard',compact('propertiesCount','usersCount','user'));
    }

    public function deactivate(User $user)
    {
        $user->update([
            'is_admin' => 0,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'თანამშრომლის სტატუსი წარმატებით შეიცვალა.',
            'is_admin' => $user->is_admin,
        ]);
    }

    public function changePassword(): View
    {
        return view('admin.pages.change_password');
    }

    public function myRatings()
    {
        // იგივე გვერდი, რასაც მენეჯერი ხედავს თანამშრომლის შეფასებებზე — საჭირო მონაცემებით ($pools, $lessThan)
        return app(\App\Http\Controllers\Admin\AdminUserController::class)
            ->showEmployeeRating(request(), currentUser()->id);

    }

    public function updatePassword(Request $request): RedirectResponse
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

    public function movementAction(Request $request){
        $response = Http::withToken('YOUR_API_TOKEN')
            ->get('hr.giftoy.ge/api/save_movement/'.currentUser()->personal_num.'/'.\request()->ip());

        if ($response->successful()) {
            $json = $response->json();
			//info($json);
            if($json['status'] == 1){
                // return redirect()->back()->with('success',$json['msg']);
				return jsonResponse(['status' => 1,'msg' => $json['msg']]);
            }
            if($json['status'] == 2){
                // return redirect()->back()->with('error',$json['msg']);
				return jsonResponse(['status' => 0,'msg' => 'წასვლის დაფიქსირებისთვის გასული უნდა იყოს 5 წუთი']);
            }

            // Now you can use $users
        } else {
            // Handle error
			return jsonResponse(['status' => 0,'msg' => 'მომხმარებელი ვერ მოიძებნა, დაუკავშირდით ადმინისტრატორს!']);
            //dd($response->status(), $response->body());
        }
    }
}
