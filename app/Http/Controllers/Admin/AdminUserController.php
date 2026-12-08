<?php

namespace App\Http\Controllers\Admin;

use App\Enums\DistrictType;
use App\Enums\RealEstateType;
use App\Http\Controllers\Controller;
use App\Models\City;
use App\Models\Order;
use App\Models\Stock;
use App\Models\User;
use App\Models\Poll;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\View\View;
use Spatie\Permission\Models\Role;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\UsersBonusRSExport;
use App\Exports\UsersBonusBankExport;
use App\Services\InfinatiIntegrationService;
use App\Services\MessageService;

class AdminUserController extends Controller
{
    public function __construct()
    {
        // $this->middleware('permission:user-list|user-create|user-edit|user-delete', ['only' => ['index', 'store']]);
        // $this->middleware('permission:user-create', ['only' => ['create', 'store']]);
        // $this->middleware('permission:user-edit', ['only' => ['edit', 'update']]);
        // $this->middleware('permission:user-delete', ['only' => ['destroy']]);
    }

    /**
     * დირექტორის როლს მხოლოდ დირექტორი ანიჭებს ან ხსნის, და დირექტორის ანგარიშს
     * (პაროლი, როლი, გათიშვა, წაშლა) მხოლოდ დირექტორი ცვლის. თორემ მენეჯერს შეეძლო
     * საკუთარი თავის დირექტორად დანიშვნა ან დირექტორის პაროლის შეცვლა.
     */
    private function guardDirector(Request $request, ?User $target = null): void
    {
        $director = \App\Services\GmFunctions::DIRECTOR;
        $me = auth()->user();
        if ($me && $me->roles->contains('name', $director)) {
            return;
        }
        if ($target && $target->roles->contains('name', $director)) {
            abort(403, 'დირექტორის ანგარიშს მხოლოდ დირექტორი ცვლის.');
        }
        $asked = $this->rolesFrom($request);
        $directorId = Role::where('name', $director)->value('id');
        foreach ($asked as $role) {
            if ((string) $role === $director || ($directorId && ctype_digit((string) $role) && (int) $role === (int) $directorId)) {
                abort(403, 'დირექტორის როლს მხოლოდ დირექტორი ანიჭებს.');
            }
        }
    }

    /**
     * ფორმიდან მოსული როლები: მთავარი როლი (roles) და დამატებითი როლები (extra_roles[]) ერთად.
     * ადრე ფორმა მხოლოდ ერთ როლს ინახავდა და ორმაგი როლის ანგარიშს (მაგ. თანამშრომელი + დირექტორი)
     * შენახვისას მეორე როლი ეკარგებოდა.
     */
    private function rolesFrom(Request $request): array
    {
        $all = array_merge(
            \Illuminate\Support\Arr::flatten((array) $request->input('roles', [])),
            \Illuminate\Support\Arr::flatten((array) $request->input('extra_roles', []))
        );
        $all = array_filter(array_map(fn ($r) => is_scalar($r) ? trim((string) $r) : '', $all), fn ($r) => $r !== '');

        return array_values(array_unique($all));
    }

    public function index(Request $request)
    {
        if (currentUser()->id != 1 && !session()->pull('users_page_verified_once', false)) {
            return redirect()->route('admin.users.verify');
        }

        Role::firstOrCreate(['name' => 'დირექტორი', 'guard_name' => 'web']);
        $roles = Role::where('name','!=','System Administrator')->get();
        return view('admin.pages.users.index',compact('roles'));
    }

    public function verifyPage(MessageService $messageService)
    {
        // გვერდის განახლება ან არასწორი კოდი ახალ SMS-ს აღარ აგზავნის, სანამ წინა კოდი მოქმედია
        $active = session('users_verification_code');
        $until = session('users_verification_expires_at');
        if ($active && $until && now()->lessThan($until)) {
            return view('admin.pages.users.verify');
        }

        $code = random_int(100, 999);

        session([
            'users_verification_code' => $code,
            'users_verification_expires_at' => now()->addMinutes(5),
            'users_verification_tries' => 0,
        ]);

        $messageService->sms('595018749','მომხმარებლების გახსნის ('.currentUser()->full_name.') ვერიფიკაციის კოდი: '.$code);
        $messageService->sms('551766669','მომხმარებლების გახსნის ('.currentUser()->full_name.') ვერიფიკაციის კოდი: '.$code);
        return view('admin.pages.users.verify');
    }

    public function verifyCode(Request $request)
    {
        $request->validate([
            'code' => ['required', 'digits:3'],
        ]);

        $sessionCode = session('users_verification_code');
        $expiresAt = session('users_verification_expires_at');

        if (!$sessionCode || !$expiresAt) {
            return back()->withErrors([
                'code' => 'ვერიფიკაციის კოდი არ არსებობს.'
            ]);
        }

        if (now()->greaterThan($expiresAt)) {

            session()->forget([
                'users_verification_code',
                'users_verification_expires_at',
            ]);

            return back()->withErrors([
                'code' => 'ვერიფიკაციის კოდის მოქმედების ვადა ამოიწურა.'
            ]);
        }

        if ((string) $request->code !== (string) $sessionCode) {
            // 5 არასწორი ცდის შემდეგ კოდი უქმდება (გამოცნობისგან დასაცავად)
            $tries = (int) session('users_verification_tries', 0) + 1;
            if ($tries >= 5) {
                session()->forget([
                    'users_verification_code',
                    'users_verification_expires_at',
                    'users_verification_tries',
                ]);

                return back()->withErrors([
                    'code' => 'კოდი 5-ჯერ არასწორად შეიყვანეთ. გამოგზავნილია ახალი კოდი.'
                ]);
            }
            session(['users_verification_tries' => $tries]);

            return back()->withErrors([
                'code' => 'ვერიფიკაციის კოდი არასწორია.'
            ]);
        }

        session()->forget([
            'users_verification_code',
            'users_verification_expires_at',
        ]);

        // მხოლოდ შემდეგი users.index request-ისთვის
        session([
            'users_page_verified_once' => true,
        ]);

        return redirect()->route('admin.users.index');
    }

    public function usersBonus(Request $request)
    {
        return view('admin.pages.users.users_bonus');
    }

    public function employeeRatings(Request $request,$type = 1)
    {
        return view('admin.pages.users.employee_ratings',compact('type'));
    }

    public function getUsersForAjax(Request $request)
    {
        $users = User::query()->latest();
        if($request->role_id){
            $users = $users->role($request->role_id);
        }
        return Datatables()->of($users)
            ->addIndexColumn()
            ->addColumn('user_full_name', function ($data) {
                $html = $data->full_name;
                if($data->hasRole('საბითუმო')){
                    $html.= '<br><br> '.$data->company_name.' '.$data->identification_code;
                }
                return $html;
            })
            ->addColumn('role', function ($data) {
                $html = '';
                foreach ($data->getRoleNames() as $v) {
                    $html .= "<span class='badge rounded-pill bg-success'>$v</span>";
                }
                return $html;
            })
            ->addColumn('user_bonus', function ($data) {
                $html = number_format($data->bonus_balance,2);
                return $html;
            })
            ->addColumn('user_counts', function ($data) {
                $html = $data->sub_users()->count();
                return $html;
            })
            ->addColumn('action', function ($data) {
                $btn = '';
//                $btn = '<a class="btn btn-primary shadow btn-xs sharp mr-1 btn-blnc" href="javascript:void(0)" onclick="balanceAction('.$data->id.')" data-status="balance-plus"><i class="fa fa-plus"></i></a>';
                $btn .= ' <a class="btn btn-primary shadow btn-xs sharp mr-1" href="' . route("admin.users.edit",$data->id) . '"><i class="fa fa-edit"></i></a>';
//                if($data->hasRole('Agent')){
                    $btn .= ' <a class="btn btn-primary shadow btn-xs sharp mr-1" href="javascript:void(0)" data-id="'.$data->id.'" id="disable_user_modal"><i class="fa fa-list"></i></a>';
//                }

//                if (currentUser()->can('user-delete')) {
                    $btn .= ' <a class="btn btn-danger shadow btn-xs sharp mr-1" href="javascript:void(0)" onclick="deleteUser(' . $data->id . ')"><i class="fa fa-trash"></i></a>';
//                }
                return $btn;
            })
            ->rawColumns(['user_counts', 'action','user_full_name','role'])
            ->make(true);
    }

    public function getUsersBalanceForAjax(Request $request)
    {
        $users = User::query()->where('bonus_balance','>',0);
        return Datatables()->of($users)
            ->addIndexColumn()
            ->addColumn('formatted_bonus_balance', function ($data) {
                $html = number_format($data->bonus_balance,2).' ₾';
                return $html;
            })
            ->rawColumns(['formatted_bonus_balance', 'action','role'])
            ->make(true);
    }

    public function getEmployeeRatingsForAjax(Request $request)
    {
        $users = User::query()
            ->orderBy('stock_id','asc')
            ->with('stock')
            ->role(5)
            ->whereNotNull('user_id')
            ->withCount('polls') // This adds polls_count field
            ; 
        return Datatables()->of($users)
            ->addIndexColumn()
            ->addColumn('formatted_user', function ($data) {
                $stock = '-';
                if($data->stock){
                    $stock = $data->stock->address;
                }
                $html = $data->full_name.' - '.$stock;
                return $html;
            })
            ->addColumn('formatted_user_tel', function ($data) {
                $html = $data->tel;
                return $html;
            })
            ->addColumn('count_polls', function ($data) {
                $html = $data->polls_count;
                return $html;
            })
            ->addColumn('action', function ($data) {
                $btn = '';
                $btn .= ' <a class="btn btn-primary shadow btn-xs sharp mr-1" href="' . route("admin.users.show.employee.ratings",$data->id) . '"><i class="fa fa-eye"></i></a>';
                if(currentUser()->id == 1){
                    $btn .= ' <a class="btn btn-primary shadow btn-xs sharp mr-1" href="' . route("admin.users.show.employee.ratings",[$data->id,'less_than' => 1]) . '"><i class="fa fa-eye"></i></a>';
                }

                $btn .= ' <a class="btn btn-primary shadow btn-xs sharp mr-1" href="' . route("admin.users.edit",$data->id) . '"><i class="fa fa-edit"></i></a>';
                
                return $btn;
            })
            ->rawColumns(['action','role'])
            ->orderColumn('count_polls', 'polls_count $1')
            ->make(true);
    }

    public function getEmployeeRatingsLessThanForAjax(Request $request)
    {
        $users = User::query()
    ->role(5)
            ->with('stock')
    ->whereNotNull('user_id')
    ->whereExists(function ($q) {
        $q->from('polls')->where('status','!=','show_user')
            ->leftJoin('poll_questions', 'poll_questions.poll_id', '=', 'polls.id')
            ->whereColumn('polls.admin_id', 'users.id')
            ->where('polls.created_at', '>=', now()->subDays(5))
            ->groupBy('polls.id')
            ->havingRaw('COALESCE(SUM(poll_questions.rating), 0) < 20');
    })
    ->get();
        return Datatables()->of($users)
            ->addIndexColumn()
            ->addColumn('formatted_user', function ($data) {
                $html = $data->full_name;
                return $html;
            })
            ->addColumn('formatted_user_tel', function ($data) {
                $html = $data->tel;
                return $html;
            })
            ->addColumn('count_polls', function ($data) {
                $html = $data->polls_count;
                return $html;
            })
            ->addColumn('action', function ($data) {
                $btn = '';
                
                $btn .= ' <a class="btn btn-primary shadow btn-xs sharp mr-1" href="' . route("admin.users.show.employee.ratings",[$data->id,'less_than' => 1]) . '"><i class="fa fa-eye"></i></a>';
                
                
                return $btn;
            })
            ->rawColumns(['action','role'])
            
            ->make(true);
    }

    public function showEmployeeRating(Request $request,$id)
    {
        $lessThan = $request->less_than;
        $user = User::query()->findOrFail($id);
        $pools = $user->polls()->latest()->get();
        if($lessThan){
            $pools = $user->polls()->where('status','!=','show_user')
    ->withSum('poll_questions as rating_sum', 'rating')
    ->whereDate('polls.created_at', '>=', now()->subDays(5))
    ->having('rating_sum', '<', 20)
    ->orderByDesc('polls.created_at')
    ->get();
        }
        if(currentUser()->hasRole('თანამშრომელი')){
            $query = $user->polls()
                ->with(['poll_questions.question', 'order'])
                ->select('polls.*')
                ->selectSub(function ($q) {
                    $q->from('poll_questions')
                    ->selectRaw('COALESCE(SUM(rating),0)')
                    ->whereColumn('poll_questions.poll_id', 'polls.id');
                }, 'rating_sum')
                ->whereDate('created_at', '!=', date('Y-m-d'));

            $pools = $query->get()->filter(function ($pool) {
                return $pool->rating_sum >= 20 || $pool->show_on_employee == 1;
            })->sortByDesc('created_at');
        }
        return view('admin.pages.users.show',compact('user','lessThan','pools'));
        
    }

    public function pollConfirm(Request $request,$id)
    {
        $poll = Poll::findOrFail($id);
        $poll->status = $request->status;
        if($request->status == 'show_user'){
            $poll->show_on_employee = 1;
        }
        
        $poll->save();

        return back()->with('success', 'შეფასება დადასტურდა');
    }

    public function pollComment(Request $request,$id){
        $poll = Poll::findOrFail($id);
        $poll->poll_comments()->create([
            'message' => $request->comment,
            'user_id' => currentUser()->id,
        ]);
        $poll->save();

        return jsonResponse(['success' => true]);
    }

    public function usersBonusRSExportExcel(){
        return Excel::download(new UsersBonusRSExport(), 'RS-ის რეპორტი.xlsx');
    }

    public function usersBonusBankExportExcel(){
        return Excel::download(new UsersBonusBankExport(), 'საბანკო რეპორტი.xlsx');
    }

    /**
     * Show the form for creating a new resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function create(): View
    {
        Role::firstOrCreate(['name' => 'დირექტორი', 'guard_name' => 'web']);
        $roles = Role::where('name','!=','System Administrator')->pluck('name', 'name')->all();

        return view('admin.pages.users.create', compact('roles'));
    }

    public function store(Request $request)
    {
        $this->validate($request, [
            'name' => 'required',
            'surname' => 'required',
            'tel' => 'required',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|same:confirm-password',
            'roles' => 'required'
        ]);
        $this->guardDirector($request);

        $input = $request->all();
        $input['password'] = Hash::make($input['password']);

        $user = User::create($input);
        $user->assignRole($request->input('roles'));

        return redirect()->to(route('admin.users.index'))
            ->with('success', 'მომხმარებელი წარმატებით დარეგისტრირდა');
    }

    public function customerBalances(){
        return view('admin.pages.users.customer_balances');
    }

    public function renderRelationData(Request $request)
    {
        $id = $request->id;
        $user = User::findOrFail($id);
        $orders = [];
        $users = [];
        
        $orders = Order::where('user_id',$id)->where('payment_status',2)->get();
        $users = User::where('parent_user_id',$id)->get();


        return jsonResponse(['status' => 0,'html' => view('admin.general.users.relation_data',compact('users','orders','id'))->render()]);
    }

    public function customerBalancesAjax()
    {
        return Datatables()->of(CustomerBalance::query()->with('user','create_user')->latest())
            ->addIndexColumn()
            ->rawColumns(['role', 'action'])
            ->make(true);
    }

    public function show($id)
    {
        $user = User::find($id);
        return view('pages.users.show', compact('user'));
    }

    public function edit($id)
    {
        $user = User::find($id);
        Role::firstOrCreate(['name' => 'დირექტორი', 'guard_name' => 'web']);
        $roles = Role::where('name','!=','System Administrator')->pluck('name', 'name')->all();
        $userRole = $user->roles->pluck('name', 'name')->all();
        $stocks = Stock::all();
        $cities = City::all();
        return view('admin.pages.users.edit', compact('user', 'roles', 'userRole','stocks','cities'));
    }

    public function getUserById($id)
    {
        $user = User::findOrFail($id);
        return $user;
    }

    public function update(Request $request, InfinatiIntegrationService $infinatiIntegrationService, $id)
    {
        $this->validate($request, [
            'name' => 'required',
            'surname' => 'required',
            'tel' => 'required',
            'personal_num' => 'required',
            'email' => '',
            'password' => 'same:confirm-password',
            'roles' => 'required'
        ]);
        $this->guardDirector($request, User::findOrFail($id));

        $input = $request->all();
    //    return $input;
        if (!empty($input['password'])) {
            $input['password'] = Hash::make($input['password']);
        } else {
            $input = Arr::except($input, array('password'));
        }

        $user = User::find($id);
        $user->update($input);
        DB::table('model_has_roles')->where('model_id', $id)->delete();

        $user->assignRole($this->rolesFrom($request));
        $customerId = $infinatiIntegrationService->getCustomer($user->personal_num)->Result;
        if($customerId){
            $customerData = $user;
            $customerData['OrgID'] = $customerId[0]->OrgID;

            $infinatiIntegrationService->updateCustomer($customerData);
        }else{
            $infinatiIntegrationService->saveCustomer($user);
        }



        return redirect()->to(route('admin.users.index'))
            ->with('success', 'მომხმარებლის ინფორმაცია წარმატებით შეიცვალა');
    }

    public function destroy($id)
    {
        $this->guardDirector(request(), User::findOrFail($id));
        User::find($id)->delete();
        return redirect()->route('users.index')
            ->with('success', 'User deleted successfully');
    }

    public function disableUser(Request $request)
    {
        // return $request->all();
        $this->guardDirector($request, User::find($request->id));
        try {
            $user = User::findOrFail($request->id);
            $cityId = $user->city_id;
            $districtId = $user->district_id;
            $user->update(['status' => 0]);
            $userAgent = $request->agent_id;

            $parcels = Property::where('agent_id',$request->id)->get();
            foreach($parcels as $parcel){
                $parcel->update(['agent_id' => $userAgent]);
            }
            return jsonResponse(['status' => 1]);
        } catch (\Exception $exception) {
            return jsonResponse(['status' => 0,'err' => $exception->getMessage()]);
        }
    }

    public function deleteUser(Request $request)
    {
        $this->guardDirector($request, User::find($request->id));
        try {
            User::findOrFail($request->id)->delete();
            return jsonResponse(['status' => 1]);
        } catch (\Exception $exception) {
            return jsonResponse(['status' => 0]);
        }
    }
}
