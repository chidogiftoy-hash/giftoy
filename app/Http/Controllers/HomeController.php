<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\View\View;

class HomeController extends Controller
{
    /**
     * Create a new controller instance.
     *
     * @return void
     */
    public function __construct()
    {
        $this->middleware('auth');
    }

    /**
     * Show the application dashboard.
     *
     * @return \Illuminate\Contracts\Support\Renderable
     */
    public function index(Request $request)
    {
        if(currentUser()->profile_finished != 1){
            return redirect()->to(route('user.profile'));
        }
        $userId = currentUser()->id;

        $orders = Order::query()
            ->where('user_id', currentUser()->id)
            ->with(['order_details.product']);

        // ძებნა შეკვეთის ნომრით ან პროდუქტის სახელით
        if ($request->filled('search')) {
            $search = trim($request->search);

            $orders->where(function ($query) use ($search) {
                $query->where('order_number', 'like', '%' . $search . '%')
                    ->orWhereHas('order_details.product', function ($q) use ($search) {
                        $q->where('title', 'like', '%' . $search . '%');
                    });
            });
        }
        if ($request->filled('status') && $request->status !== 'all') {

            $orders->where('status', $request->status);

        }
        // თარიღის ფილტრი
        if ($request->filled('period')) {
            switch ($request->period) {
                case '30':
                    $orders->where('created_at', '>=', now()->subDays(30));
                    break;

                case '180':
                    $orders->where('created_at', '>=', now()->subMonths(6));
                    break;

                case '365':
                    $orders->where('created_at', '>=', now()->subYear());
                    break;
            }
        }

        // დალაგება
        switch ($request->sort) {
            case 'oldest':
                $orders->oldest();
                break;

            case 'price_asc':
                $orders->orderBy('total_price', 'asc');
                break;

            case 'price_desc':
                $orders->orderBy('total_price', 'desc');
                break;

            case 'newest':
            default:
                $orders->latest();
                break;
        }

        // gt: without a search or filter only the latest order is loaded (the page used to render every order at once);
        // with a search/filter the result is capped so the page stays fast
        $gtFiltered = $request->filled('search') || $request->filled('status') || $request->filled('period') || $request->filled('sort');
        $orders = $orders->limit($gtFiltered ? 30 : 1)->get();

        $counts = [
            'all' => Order::where('user_id', $userId)->count(),

            'pending' => Order::where('user_id', $userId)
                ->where('status', 2)
                ->count(),

            'prepared' => Order::where('user_id', $userId)
                ->where('status', 3)
                ->count(),

            'completed' => Order::where('user_id', $userId)
                ->where('status', 4)
                ->count(),

            'cancelled' => Order::where('user_id', $userId)
                ->where('status', 1)
                ->count(),
        ];

        return view('user.index', compact('orders', 'counts'));
    }

    public function invitedUsers(): View
    {
        $users = User::where('parent_user_id',currentUser()->id)->get();
        return view('user.invited_users',compact('users'));
    }
}
