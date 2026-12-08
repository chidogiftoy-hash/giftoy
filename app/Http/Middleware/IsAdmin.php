<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;

class IsAdmin
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @return mixed
     */
    public function handle($request, Closure $next)
    {
        // 
        if(!currentUser()->hasRole('ადმინისტრატორი') && !currentUser()->hasRole('ინფლუენსერი') && !currentUser()->hasRole('საწყობის თანამშრომელი') && !currentUser()->hasRole('თანამშრომელი') && !currentUser()->hasRole('მენეჯერი') && !currentUser()->hasRole('SEO მენეჯერი')){
        	return response(redirect()->to(route('user.dashboard')));
        }

        if(currentUser()->is_admin == 0){
            return response(redirect()->to(route('user.dashboard')));
        }
        
        // დირექტორის მიერ გამორთული ფუნქციის გვერდი პირდაპირი ბმულითაც არ იხსნება
        try {
            $route = $request->route();
            // currentUser() optional()-ში გახვეულ ობიექტს აბრუნებს, GmFunctions კი ნამდვილ User-ს ითხოვს:
            // ამის გამო შემოწმება შეცდომით მთავრდებოდა და ყველას ატარებდა. აქ ნამდვილი მომხმარებელი გვჭირდება.
            $me = auth()->user();
            // მთელი განყოფილება: შენახვა, რედაქტირება, წაშლა და ajax-იც — არა მხოლოდ მთავარი გვერდი.
            // ამის გარეშე ნებისმიერ თანამშრომელს პირდაპირი მოთხოვნით შეეძლო სხვისი როლისა და პაროლის შეცვლა.
            if ($route && !\App\Services\GmFunctions::areaAllowed($me, $route->getName())) {
                abort(403, 'ეს ფუნქცია თქვენი როლისთვის გამორთულია.');
            }
            if ($route && $request->isMethod('GET') && !$request->ajax()) {
                $key = \App\Services\GmFunctions::keyForRoute($route->getName(), $route->parameters());
                if ($key && !\App\Services\GmFunctions::allowed($me, $key)) {
                    abort(403, 'ეს ფუნქცია თქვენი როლისთვის გამორთულია.');
                }
            }
        } catch (\Symfony\Component\HttpKernel\Exception\HttpException $e) {
            throw $e;
        } catch (\Throwable $e) {
            // შემოწმების შეცდომა გვერდს არ უნდა აჩერებდეს
        }

        return $next($request);
    }
}
