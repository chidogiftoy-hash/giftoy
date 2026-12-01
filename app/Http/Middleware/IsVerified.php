<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;

class IsVerified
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
        $user = currentUser();
        if ($user->profile_finished == 0 && $request->path() != 'user/profile') {
            // Redirect to the profile completion page
            return redirect('/user/profile');
        }
        return $next($request);
    }
}
