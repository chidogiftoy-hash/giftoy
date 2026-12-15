<?php


namespace App\Providers;

use App\Models\Card;
use App\Models\City;
use App\Models\Cart;
use App\Models\Stock;
use App\Models\CompanyMail;
use App\Models\Category;
use App\Models\GeneralSetting;
use App\Models\Language;
use App\Models\License;
use App\Models\Task;
use App\Models\User;
use Illuminate\Support\Facades\View;
use Illuminate\Support\ServiceProvider;

class ViewServiceProvider extends ServiceProvider
{
    public function register()
    {
        //
    }

    /**
     * Bootstrap any application services.
     *
     * @return void
     */
    public function boot()
    {
        // Using class based composers...
        View::composer(
            'profile', 'App\Http\View\Composers\ProfileComposer'
        );

        // საიტის საერთო მონაცემები: ერთ მოთხოვნაზე ერთხელ გამოითვლება (ადრე ყოველ ჩასმულ ფაილზე
        // თავიდან ეშვებოდა), კატეგორიების ხე და ფილიალები კი 10 წუთით ინახება ქეშში.
        View::composer(['website.*','auth.login'], function ($view) {
            $request = request();
            $shared = $request->attributes->get('gt_site_shared');
            if ($shared === null) {
                $user_id = auth()->user()->id ?? null;
                $carts = $user_id != null
                    ? Cart::where('user_id', $user_id)->get()
                    : Cart::where('session_id', session()->get('session_id'))->get();

                // 2026-12-15: მენიუ რიგდება sort_by-ით (საახალწლო და სათამაშოები წინ); გასაღები შეიცვალა, რომ ძველი რიგი ქეშიდან არ წაიკითხოს
                $categories = \Illuminate\Support\Facades\Cache::remember('gt.site.categories.v2', 600, function () {
                    $roots = Category::where('type', 2)->whereNull('parent_id')->orderByDesc('sort_by')->orderBy('id')->get();
                    $ids = $roots->pluck('infinati_category_id')->filter()->values()->all();
                    $subs = $ids
                        ? Category::whereIn('parent_id', $ids)->orderBy('title')->get()->groupBy('parent_id')
                        : collect();
                    // მენიუს მხოლოდ ის სჭირდება, აქვს თუ არა კატეგორიას პროდუქტი; ადრე ამისთვის ყველა
                    // პროდუქტი იტვირთებოდა. აქ ერთი დაჯგუფებული მოთხოვნაა, ხოლო products კავშირში
                    // დევს ნიშანი (0 ან 1 ელემენტი) და არა ნამდვილი პროდუქტები.
                    $counts = \App\Models\Product::query()->whereNotNull('img')
                        ->selectRaw('category_id, count(*) as c')->groupBy('category_id')->pluck('c', 'category_id');
                    $mark = function ($cat) use ($counts) {
                        $has = (int) ($counts[$cat->infinati_category_id] ?? 0) > 0;
                        $cat->setRelation('products', collect($has ? [true] : []));
                    };
                    foreach ($roots as $root) {
                        $children = $subs->get($root->infinati_category_id, collect())->values();
                        foreach ($children as $child) {
                            $mark($child);
                        }
                        $root->setRelation('subCategories', $children);
                        $root->setRelation('subcategories', $children);
                        $mark($root);
                    }
                    return $roots;
                });

                $favoritesCount = 0;
                if (isset($_COOKIE['car_ids']) && json_decode($_COOKIE['car_ids'], true)) {
                    $favoritesCount = count(json_decode($_COOKIE['car_ids'], true));
                }

                $branches = \Illuminate\Support\Facades\Cache::remember('gt.site.branches.v1', 600, function () {
                    return Stock::select('address','latitude','longitude')->where('is_published',1)->whereNotNull('latitude')->whereNotNull('longitude')->orderBy('sort_order','asc')->get();
                });

                $shared = compact('carts', 'categories', 'branches', 'favoritesCount');
                $request->attributes->set('gt_site_shared', $shared);
            }
            $view
                ->with('carts', $shared['carts'])
                ->with('categories', $shared['categories'])
                ->with('branches', $shared['branches'])
                ->with('favoritesCount', $shared['favoritesCount'])
            ;
        });

        View::composer('auth.register', function ($view) {
            $cities = City::all();
            $view
                ->with('cities', $cities)
            ;
        });

        // Using Closure based composers...
        View::composer('dashboard', function ($view) {
            $usersCount = User::all()->count();
            $view
                ->with('usersCount', $usersCount)
            ;
        });
    }
}
