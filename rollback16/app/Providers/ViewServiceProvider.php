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

        View::composer(['website.*','auth.login'], function ($view) {
//            $languages = Language::all();
            $user_id = auth()->user()->id??null;
            $carts = Cart::where('session_id',session()->get('session_id'))->get();
            if($user_id != null){
                $carts = Cart::where('user_id',$user_id)->get();
            }else{
                $carts = Cart::where('session_id',session()->get('session_id'))->get();
            }
            $categories = Category::where('type',2)->whereNull('parent_id')->get();
            $favoritesCount = 0;
            if(isset($_COOKIE['car_ids']) && json_decode($_COOKIE['car_ids'],true)){
                $favoritesCount = count(json_decode($_COOKIE['car_ids'],true));
            }
            $branches = Stock::select('address','latitude','longitude')->where('is_published',1)->whereNotNull('latitude')->whereNotNull('longitude')->orderBy('sort_order','asc')->get();
            $view
                ->with('carts', $carts)
                ->with('categories', $categories)
                ->with('branches', $branches)
                ->with('favoritesCount', $favoritesCount)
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
