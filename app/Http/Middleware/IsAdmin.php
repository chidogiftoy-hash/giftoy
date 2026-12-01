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
        
        return $next($request);
    }
}
