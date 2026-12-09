<?php

namespace App\Http\Controllers;

use App\Models\Cart;
use App\Models\Order;
use App\Models\Category;
use App\Models\SubCategory;
use App\Models\Product;
use App\Models\Page;
use App\Models\User;
use App\Models\Stock;
use App\Models\Question;
use App\Models\Poll;
use App\Models\File;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\View\View;
use App\Services\MessageService;
use Auth;
use Illuminate\Support\Facades\Http;

class CoreController extends Controller
{
    public function index(): View
    {
        // მთავარი გვერდის მონაცემები 5 წუთით ინახება ქეშში; ადრე ყოველ გახსნაზე თავიდან ითვლებოდა.
        $categories = Category::where('type',2)->whereNull('parent_id')->orderBy('sort_by','desc')->get();
        $products = \Illuminate\Support\Facades\Cache::remember('gt.home.products.v1', 300, function () {
            return Product::take(2)->whereNotNull('img')->whereHas('product_stocks', function ($query) {
                $query->where('quantity', '>', 0);
            })->get();
        });
        $productsHotOffers = \Illuminate\Support\Facades\Cache::remember('gt.home.hot.v1', 300, function () {
            return Product::whereNotNull('img')->whereHas('product_stocks', function ($query) {
                $query->where('quantity', '>', 0);
            })->where(function ($query) {
                $query->where('is_hot_offer', 1)
                    ->orWhereHas('category', function ($q) {
                        $q->where('is_sale', 1)->whereDate('start_date', '<=', now())
                            ->whereDate('end_date', '>=', now());
                    });
            })->take(12)->get();
        });

        // გარე სერვისის გამოძახება შესული მომხმარებლისთვის: 2 წამის ლიმიტით და 5 წუთიანი ქეშით,
        // რომ მისი შეფერხება მთავარ გვერდს აღარ აჩერებდეს.
        $todayMovement = null;
        if(Auth::check()){
            $personalNum = currentUser()->personal_num;
            // შედეგი მასივში ინახება, რომ ცარიელი პასუხიც (null) დაიქეშოს და გამოძახება აღარ განმეორდეს.
            $movement = \Illuminate\Support\Facades\Cache::remember('gt.home.movement.v2.'.md5((string) $personalNum), 300, function () use ($personalNum) {
                $value = null;
                try {
                    $response = Http::withToken('YOUR_API_TOKEN')->timeout(2)
                        ->get('hr.giftoy.ge/api/movement/'.$personalNum);
                    if ($response->successful()) {
                        $json = $response->json();
                        if (($json['status'] ?? null) == 1) {
                            $value = $json['start_date'] ?? null;
                        }
                    }
                } catch (\Throwable $e) {
                }
                return ['v' => $value];
            });
            $todayMovement = $movement['v'] ?? null;
        }
        $branches = \Illuminate\Support\Facades\Cache::remember('gt.site.branches.v1', 600, function () {
            return Stock::select('address','latitude','longitude')->where('is_published',1)->whereNotNull('latitude')->whereNotNull('longitude')->orderBy('sort_order','asc')->get();
        });
        $productsCount = \Illuminate\Support\Facades\Cache::remember('gt.home.count.v1', 300, function () {
            return Product::query()->whereHas('product_stocks', function ($query) {
                $query->where('quantity', '>', 0);
            })->where('img_verified',1)->whereNotNull('img')->count();
        });
        return view('website.pages.index',compact('products','categories','productsHotOffers','todayMovement','branches','productsCount'));
    }

    public function downloadFile($id)
    {
        $file = File::findOrFail($id);

        if (filter_var($file->file, FILTER_VALIDATE_URL)) {

            // გარე ლინკი
            $link = $file->file;
            return redirect()->away($link);
        } else {

            // ლოკალური ფაილი
            if (file_exists(public_path('storage/' . $file->file))) {
                $link = public_path('storage/' . $file->file);
            } else {
                $link = public_path($file->file);
            }

        }

        return response()->download($link);
    }

    // public function fetchProducts(Request $request){
    //     if($request->get('query'))
    //     {
    //         $query = $request->get('query');
    //         $data = Product::
    //         where('title', 'LIKE', "%{$query}%")->whereNotNull('img')->where('price','>',0)
    //             ->get();
    //         $output = '<ul class="dropdown-menu" style="display: block; position: relative; width: 100%; height: 400px; overflow: hidden; overflow-y: scroll;">';
    //         foreach($data as $row)
    //         {
    //             $output .= '
    //             <li><a class="dropdown-item d-flex" style="font-size: 12px;" href="'.route('product.detail',['id' => $row->id,'slug' => $row->slug]).'"><img style="  height: 30px; margin-right: 5px; width: 30px; object-fit: contain;" src="'.$row->get_image.'"> <span>'.$row->title.' </span> <span style="font-weight: 700; font-size: 15px; letter-spacing: -0.02em; color: var(--tp-theme-primary);  font-size:12px;  margin-left: 10px;">'.$row->sale_price.' ₾ </span></a></li>
    //             ';
    //         }
    //         $output .= '</ul>';
    //         echo $output;
    //     }
    // }

    /** Apply catalog relevance before pagination, while keeping explicit price/date sorting. */
    private function matchCatalogTitle($products, string $input, bool $rank, bool $categories = false, bool $suggest = false)
    {
        $text = mb_strtolower(mb_substr(trim($input), 0, 100));
        if ($text === '') {
            return;
        }
        $georgian = strtr($text, [
            'tch'=>'ჭ', 'sh'=>'შ', 'ch'=>'ჩ', 'ts'=>'ც', 'dz'=>'ძ', 'zh'=>'ჟ', 'kh'=>'ხ', 'gh'=>'ღ', 'th'=>'თ',
            'a'=>'ა', 'b'=>'ბ', 'g'=>'გ', 'd'=>'დ', 'e'=>'ე', 'v'=>'ვ', 'z'=>'ზ', 't'=>'თ',
            'i'=>'ი', 'k'=>'კ', 'l'=>'ლ', 'm'=>'მ', 'n'=>'ნ', 'o'=>'ო', 'p'=>'პ', 'r'=>'რ',
            's'=>'ს', 'u'=>'უ', 'f'=>'ფ', 'q'=>'ქ', 'y'=>'ყ', 'w'=>'წ', 'c'=>'ც', 'x'=>'ხ',
            'j'=>'ჯ', 'h'=>'ჰ',
        ]);
        $forms = array_values(array_unique([$text, $georgian]));
        $patterns = array_map(fn ($word) => addcslashes($word, '\\%_'), $forms);
        // For a single word allow one inserted, omitted or substituted letter.
        $near = [];
        foreach ($forms as $word) {
            if (!$suggest || !preg_match('/^\p{L}{4,20}$/u', $word)) {
                continue;
            }
            $chars = preg_split('//u', $word, -1, PREG_SPLIT_NO_EMPTY);
            foreach ($chars as $i => $char) {
                $left = implode('', array_slice($chars, 0, $i));
                $right = implode('', array_slice($chars, $i + 1));
                $near[] = $left.'[[:alpha:]]?'.$right;
                if (isset($chars[$i + 1])) {
                    $near[] = $left.$chars[$i + 1].$char.implode('', array_slice($chars, $i + 2));
                }
                $near[] = $left.'[[:alpha:]]'.$char.$right;
            }
            $near[] = $word.'[[:alpha:]]';
        }
        $groups = \App\Services\CatalogTerms::groups($text);
        $products->where(function ($q) use ($patterns, $near, $categories, $groups) {
            if ($groups) {
                $q->orWhere(function ($all) use ($groups) {
                    foreach ($groups as $forms) {
                        // Tokens contain letters and numbers only. Each must start a title word.
                        $all->whereRaw('LOWER(title) REGEXP ?', ['(^|[^[:alnum:]])('.implode('|', $forms).')']);
                    }
                });
            }
            foreach ($patterns as $pattern) {
                $like = '%'.$pattern.'%';
                $q->orWhere(function ($barcode) use ($like, $categories) {
                    $barcode->where('barcode', 'like', $like);
                    if (!$categories) {
                        $barcode->whereHas('product_stocks', function ($stock) {
                            $stock->select(DB::raw('SUM(quantity)'))->groupBy('product_id')->havingRaw('SUM(quantity) > 5');
                        });
                    }
                });
                if ($categories) {
                    $q->orWhereHas('category', fn ($cat) => $cat->where('title', 'like', $like));
                }
            }
            if ($near) {
                $q->orWhereRaw('LOWER(title) REGEXP ?', ['(^|[^[:alnum:]])('.implode('|', $near).')($|[^[:alnum:]])']);
            }
        });
        if ($rank) {
            $slots = implode(',', array_fill(0, count($forms), '?'));
            $prefix = implode(' OR ', array_fill(0, count($forms), 'LOWER(title) LIKE ?'));
            $order = "CASE WHEN LOWER(title) IN ($slots) OR barcode = ? THEN 0 WHEN $prefix THEN 1 WHEN $prefix THEN 2";
            $bindings = [...$forms, $text, ...array_map(fn ($p) => $p.'%', $patterns), ...array_map(fn ($p) => '%'.$p.'%', $patterns)];
            if ($near) {
                $word = '('.implode('|', $near).')';
                $order .= ' WHEN LOWER(title) REGEXP ? THEN 3 WHEN LOWER(title) REGEXP ? THEN 4';
                $bindings[] = '^'.$word.'$';
                $bindings[] = '^'.$word.'($|[^[:alnum:]])';
            }
            $products->orderByRaw($order.' ELSE 5 END', $bindings);
        }
    }

    public function fetchProducts(Request $request)
    {
        if ($request->get('query')) {

            $query = trim($request->get('query'));

            $builder = Product::query()->whereNotNull('img')->where('price', '>', 0);
            $this->matchCatalogTitle($builder, $query, true, true, true);
            $data = $builder->orderBy('id')->limit(30)->get();

            $output = '<ul class="dropdown-menu" style="display: block; position: relative; width: 100%; height: 400px; overflow: hidden; overflow-y: scroll;">';

            foreach ($data as $row) {

                $output .= '
                    <li>
                        <a class="dropdown-item d-flex align-items-center"
                           style="font-size: 12px;"
                           href="' . route('product.detail', [
                                'id' => $row->id,
                                'slug' => $row->slug
                           ]) . '">
    
                            <img
                                style="height: 30px; margin-right: 8px; width: 30px; object-fit: contain;"
                                src="' . $row->get_image . '">
    
                            <div>
                                <span>' . $row->title . '</span>
    
                                <div style="font-size: 10px; color: #999;">
                                    კოდი: ' . $row->barcode . '
                                </div>
                            </div>
    
                            <span style="
                                font-weight: 700;
                                font-size: 12px;
                                letter-spacing: -0.02em;
                                color: var(--tp-theme-primary);
                                margin-left: 10px;
                            ">
                                ' . $row->sale_price . ' ₾
                            </span>
    
                        </a>
                    </li>
                ';
            }

            $output .= '</ul>';

            echo $output;
        }
    }

    public function productReview(Request $request){
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string',
        ]);
        $product = Product::findOrFail($request->product_id);
        $product->product_reviews()->create([
            'product_id' => $request->product_id,
            'user_id' => auth()->id(),
            'rating' => $request->rating,
            'comment' => $request->comment,
        ]);

        return back()->with('success', 'მადლობთ, თქვენი შეფასება მიღებულია!');
    }

    public function showReceipt(Order $order)
    {
        $questions = Question::limit(1)->get();
        return view('receipt', compact('order','questions'));
    }

    public function receiptRateStore(Request $request,MessageService $messageService){

        $data = $request->only('comment');
        $data['order_id'] = $request->order_id;

        // Check if at least one rating exists
        $hasRating = false;
        $questionRatings = [];

        if ($request->question_id) {
            foreach ($request->question_id as $qid) {
                $rating = $request->post("rating-$qid");

                if (!is_null($rating) && $rating !== '' && $rating != 0) {
                    $hasRating = true;
                    $questionRatings[] = [
                        'question_id' => $qid,
                        'rating' => $rating
                    ];
                }
            }
        }

        // Only proceed if at least one question was rated
        if ($hasRating) {
            $data['admin_id'] = Order::findOrFail($data['order_id'])->admin_id;
            $poll = Poll::create($data);

            foreach ($questionRatings as $qr) {
                $poll->poll_questions()->create($qr);
            }

            if($poll->poll_questions()->sum('rating') < 15){
                $msg = 'შემოვიდა თანამშრომლის შეფასება ('.$poll->poll_questions()->sum('rating').' ქულით, '.$poll->admin->full_name.'), შეკვეთის ID: '.$poll->order->order_number;
                if(!$poll->admin_id){
                    $msg = 'შემოვიდა თანამშრომლის შეფასება ('.$poll->poll_questions()->sum('rating').' ქულით, შეკვეთის ID: '.$poll->order->order_number;
                }
                $messageService->sms('577117511',$msg);
            }

            return redirect()->back()->with('Success','გმადლობთ, თქვენი შეფასება წარმატებით გაიგზავნა!');
        }

        return redirect()->back()->with('Error','შეცდომა, შეფასების შენახვა ვერ მოხერხდა!');
        // return $request->all();
    }

    public function page($id): View
    {
        $page = Page::findOrFail($id);
        return view('website.pages.page',compact('page'));
    }

    public function app(Request $request)
    {
        $userAgent = $request->header('User-Agent');

        if (stripos($userAgent, 'iPhone') !== false || stripos($userAgent, 'iPad') !== false || stripos($userAgent, 'iOS') !== false) {
            return redirect()->to('https://apps.apple.com/us/app/giftoy/id6738738009');
        } elseif (stripos($userAgent, 'Android') !== false) {
            return redirect()->to('https://play.google.com/store/apps/details?id=com.giftoy.app');
        } else {
            return view('website.pages.application');
        }
    }

    public function registerUser(Request $request,MessageService $messageService)
    {
        $result = $messageService->verificationSms($request->tel);
        if($result['code'] == 0){
            return jsonResponse(['status' => 1]);
        }
    }

    /**
     * ტელეფონით შესვლა (გასწორდა 2026-12-08):
     *  - ნომერი მთლიანად უნდა ემთხვეოდეს (ადრე ნომრის ნაწილიც საკმარისი იყო და სხვისი ანგარიში იხსნებოდა);
     *  - კოდი მიბმულია იმ მომხმარებელზე და ნომერზე, რომელზეც გაიგზავნა; ცარიელი კოდი აღარ გადის;
     *  - კოდს 5 წუთი ვადა აქვს, ერთ კოდზე 5 ცდაა, გამოყენების შემდეგ უქმდება;
     *  - ერთ ნომერზე 10 წუთში მაქსიმუმ 5 SMS, საათში მაქსიმუმ 10 არასწორი ცდა.
     */
    private function gmPhoneLoginUser($tel): ?User
    {
        $digits = preg_replace('/\D+/', '', (string) $tel) ?? '';
        if (strlen($digits) === 12 && str_starts_with($digits, '995')) {
            $digits = substr($digits, 3);
        }
        if (strlen($digits) !== 9) {
            return null;
        }
        $user = User::where('tel', $digits)->where('is_active', 1)->first();
        if (!$user) {
            // ბაზაში ზოგი ნომერი 995-ით ან სხვა თავსართით წერია: ბოლო 9 ციფრი უნდა ემთხვეოდეს და ასეთი ერთადერთი იყოს
            $found = User::where('tel', 'like', '%' . $digits)->where('is_active', 1)->limit(2)->get();
            $user = $found->count() === 1 ? $found->first() : null;
        }
        return $user;
    }

    /**
     * 2026-12-10: SMS, რომელსაც ტელეფონი თვითონ კითხულობს (ბოლო ხაზზე „@giftoy.ge #კოდი“ — კოდი ველში თვითონ ჩაიწერება).
     * 09.12-ს ეს ფორმატი ოპერატორთან არ დადიოდა, ამიტომ ჯერ მხოლოდ ადმინისტრატორს / მენეჯერს / დირექტორს ეგზავნება;
     * დანარჩენებს — ერთხაზიანი ტექსტი, როგორც აქამდე. შემოწმების შემდეგ ყველას ჩაერთვება.
     */
    private function gmOtpBound($user): bool
    {
        try {
            return (bool) $user->hasRole('ადმინისტრატორი');
        } catch (\Throwable $e) {
            return false;
        }
    }

    private function gmPhoneLoginForget(): void
    {
        session()->forget(['verification_code', 'verification_tel', 'verification_user_id', 'verification_expires', 'verification_attempts']);
    }

    public function loginPhoneNumber(Request $request,MessageService $messageService)
    {
        info($request->tel.' - '.$request->ip());
        if($request->stage == 'send_otp'){
            $user = $this->gmPhoneLoginUser($request->tel);
            if($user){
                $sendKey = 'gm-otp-send:' . $user->id;
                if (\Illuminate\Support\Facades\RateLimiter::tooManyAttempts($sendKey, 5)) {
                    return jsonResponse(['status' => 0, 'message' => 'ძალიან ბევრი მოთხოვნა. სცადეთ 10 წუთში.']);
                }
                \Illuminate\Support\Facades\RateLimiter::hit($sendKey, 600);
                $result = $messageService->verificationSms($user->tel, $this->gmOtpBound($user));
                session()->put('verification_user_id', $user->id);
                session()->put('verification_expires', time() + 300);
                session()->put('verification_attempts', 0);
                return jsonResponse(['status' => 1]);
            }
            return jsonResponse(['status' => 0]);
        }
        return jsonResponse(['status' => 0]);
    }

    public function loginPhoneNumberAuth(Request $request,MessageService $messageService)
    {
        info($request->tel.' - '.$request->ip());
        $fail = function (string $message) {
            return redirect()->back()->with('error', $message);
        };
        $code = trim((string) $request->verification_code);
        $sent = (string) session()->get('verification_code', '');
        $userId = (int) session()->get('verification_user_id', 0);
        if ($code === '' || $sent === '' || $userId < 1 || time() > (int) session()->get('verification_expires', 0)) {
            return $fail('ვერიფიკაციის კოდი არასწორია ან ვადა გაუვიდა. მოითხოვეთ ახალი კოდი.');
        }
        $failKey = 'gm-otp-fail:' . $userId;
        $attempts = (int) session()->get('verification_attempts', 0) + 1;
        session()->put('verification_attempts', $attempts);
        $user = User::where('id', $userId)->where('is_active', 1)->first();
        if ($attempts > 5 || !$user || (string) session()->get('verification_tel', '') !== (string) $user->tel
            || \Illuminate\Support\Facades\RateLimiter::tooManyAttempts($failKey, 10)) {
            $this->gmPhoneLoginForget();
            return $fail('ძალიან ბევრი არასწორი ცდა ან კოდი აღარ მოქმედებს. მოითხოვეთ ახალი კოდი.');
        }
        if (!hash_equals($sent, $code)) {
            \Illuminate\Support\Facades\RateLimiter::hit($failKey, 3600);
            return $fail('ვერიფიკაციის კოდი არასწორია!');
        }
        $this->gmPhoneLoginForget();
        Auth::loginUsingId($user->id);
        $request->session()->regenerate();
        return redirect('/hr');
    }

    public function products(Request $request)
    {
        $category = [];
        // if(currentUser()->hasRole('ადმინისტრატორი')){
        //     $products = Product::query();
        // }else{
            $products = Product::query()->whereHas('product_stocks', function ($query) {
            $query->where('quantity', '>', 0);
        })->where('img_verified',1)->whereNotNull('img');
        // }
        /*
        ->whereHas('product_stocks', function ($query) {
                $query->select(DB::raw('SUM(quantity) as total_quantity'))
                    ->groupBy('product_id')
                    ->havingRaw('total_quantity > 5');
            })
        */
        // $products = Product::query()->whereNotNull('img');
        $subCategories = [];
        if ($request->filled('title')) {
            $this->matchCatalogTitle($products, (string) $request->title, !$request->sort_by);
        }
        if ($request->category_id){
            $parentCategory = Category::where('infinati_category_id',$request->category_id)->first();
            $categoryIds = $parentCategory->subcategories()->pluck('infinati_category_id')->toArray();
            $categoryIds[] = $parentCategory->infinati_category_id;
            $products = $products->whereIn('category_id',$categoryIds);
            $category = $parentCategory;
        }
        if ($request->filled('price_min')) {
            $products->where('price', '>=', $request->price_min);
        }
        if ($request->filled('price_max')) {
            $products->where('price', '<=', $request->price_max);
        }
        // if ($request->sub_category_id){
        //     $products = $products->where('sub_category_id',$request->sub_category_id);
        // }
        // return $request->sub_categories;
        if ($request->sub_categories){
            $products = $products->whereIn('sub_category_id',$request->sub_categories);
        }
        if ($request->hot_offer){
            $products = $products->where(function ($query) {
                $query->where('is_hot_offer', 1)
                    ->orWhereHas('category', function ($q) {
                        $q->where('is_sale', 1)->whereDate('start_date', '<=', now())
                            ->whereDate('end_date', '>=', now());;
                    });
            });
        }
        $sortField = 'id';
        $direction = 'desc';
        if ($request->sort_by) {

            switch($request->sort_by) {
                case 'price_asc':
                    $sortField = 'price';
                    $direction = 'asc';
                    break;
                case 'price_desc':
                    $sortField = 'price';
                    $direction = 'desc';
                    break;
                case 'date_asc':
                    $sortField = 'created_at';
                    $direction = 'asc';
                    break;
                case 'date_desc':
                    $sortField = 'created_at';
                    $direction = 'desc';
                    break;
                default:
                    $sortField = 'id';
                    $direction = 'desc';
            }
        }

        $products = $products->orderBy($sortField,$direction);

        $products = $products->paginate(12);

        return view('website.pages.products',compact('products','subCategories','category'));
    }

    public function productsAjax(Request $request){
        // if(currentUser()->hasRole('ადმინისტრატორი') || currentUser()->hasRole('თანამშრომელი') || currentUser()->hasRole('SEO მენეჯერი')){
        //     $products = Product::query();
        // }else{
            $products = Product::query()->whereHas('product_stocks', function ($query) {
            $query->where('quantity', '>', 0);
        })->where('img_verified',1)->whereNotNull('img');
        // }
        // $products = Product::whereNotNull('img');
        if ($request->filled('title')) {
            $this->matchCatalogTitle($products, (string) $request->title, !$request->sort_by, false, $request->boolean('suggest'));
        }
        if ($request->category_id){
            // $subCategories = SubCategory::where('infinati_category_id',$request->category_id)->get();
            // $products = $products->where('category_id',$request->category_id);
            $parentCategory = Category::where('infinati_category_id',$request->category_id)->first();
            $categoryIds = $parentCategory->subcategories()->pluck('infinati_category_id')->toArray();
            $categoryIds[] = $parentCategory->infinati_category_id;
            $products = $products->whereIn('category_id',$categoryIds);
        }
        if ($request->filled('price_min')) {
            $products->where('price', '>=', $request->price_min);
        }
        if ($request->filled('price_max')) {
            $products->where('price', '<=', $request->price_max);
        }
        if ($request->sub_category_id){
            $products = $products->where('sub_category_id',$request->sub_category_id);
        }
        if ($request->hot_offer){
            $products = $products->where(function ($query) {
                $query->where('is_hot_offer', 1)
                    ->orWhereHas('category', function ($q) {
                        $q->where('is_sale', 1)->whereDate('start_date', '<=', now())
                            ->whereDate('end_date', '>=', now());;
                    });
            });
        }
        $sub_categories = json_decode($request->input('sub_categories'), true);
        if ($sub_categories){
            $products = $products->whereIn('sub_category_id',$sub_categories);
        }
        $sortField = 'id';
        $direction = 'desc';
        if ($request->sort_by) {

            switch($request->sort_by) {
                case 'price_asc':
                    $sortField = 'price';
                    $direction = 'asc';
                    break;
                case 'price_desc':
                    $sortField = 'price';
                    $direction = 'desc';
                    break;
                case 'date_asc':
                    $sortField = 'created_at';
                    $direction = 'asc';
                    break;
                case 'date_desc':
                    $sortField = 'created_at';
                    $direction = 'desc';
                    break;
                default:
                    $sortField = 'id';
                    $direction = 'desc';
            }
        }
        // $showLimit = 50;
        $products = $products->orderBy($sortField,$direction);
        $products = $products->paginate(12);
        return response()->json($products);
    }

    public function productDetail($id)
    {
        if(currentUser()->hasRole('ადმინისტრატორი') || currentUser()->hasRole('თანამშრომელი')){
            $product = Product::findOrFail($id);
        }else{
            $product = Product::whereNotNull('img')->where('img_verified',1)->whereHas('product_stocks', function ($query) {
            $query->where('quantity', '>', 0);
        })->findOrFail($id);
        }
        $relationProducts = Product::whereNotIn('id',[$id])->where('category_id',$product->category_id)->whereNotNull('img')->whereHas('product_stocks', function ($query) {
            $query->where('quantity', '>', 0);
        })->take(12)->get();

        return view('website.pages.product_detail',compact('product','relationProducts'));
    }

    public function favorites()
    {
        $cookieCarIds = [];
        if (key_exists('car_ids', $_COOKIE)){
            $cookieCarIds = json_decode($_COOKIE['car_ids'],true);
        }
        $products = Product::whereIn('id',$cookieCarIds)->get();
        return view('user.favorites',compact('products'));
    }

    public function actionProductFavorite(Request $request): JsonResponse
    {
        $cookieCarIds = [];
        $expireDate = time() + (86400 * 15);
        if (key_exists('car_ids', $_COOKIE)) {
            if ($request->action == 1){
                $cookieCarIds = json_decode($_COOKIE['car_ids'],true);
                if (($key = array_search($request->car_id, $cookieCarIds)) !== false) {
                    unset($cookieCarIds[$key]);
                }
                setcookie('car_ids', json_encode($cookieCarIds), $expireDate, "/");
            }else{
                $cookieCarIds = json_decode($_COOKIE['car_ids'],true);
                array_push($cookieCarIds, (int)$request->car_id);
                setcookie('car_ids', json_encode($cookieCarIds), $expireDate, "/");
            }
        } else {
            // $cookieCarIds = json_decode($_COOKIE['car_ids'],true);
            array_push($cookieCarIds, (int)$request->car_id);
            setcookie('car_ids', json_encode([(int)$request->car_id]), $expireDate, "/");
        }
        //return $cookieCarIds;

        return jsonResponse(['status' => 1,'action' => $request->action,'favorites' => count($cookieCarIds)]);
    }

    public function ajaxStocks(){
        return Stock::select('address','latitude','longitude')->where('is_published',1)->whereNotNull('latitude')->whereNotNull('longitude')->orderBy('sort_order','asc')->get();
    }
}