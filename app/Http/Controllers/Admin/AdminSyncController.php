<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use App\Jobs\UpdateCategories;
use App\Jobs\UpdateProducts;
use App\Jobs\UpdateProductStockDispatcher;
use App\Jobs\SyncStockProducts;

class AdminSyncController extends Controller
{
    public function index()
    {
        return view('admin.pages.sync');
    }

    public function getCategories()
    {
        UpdateCategories::dispatch();
        return back()->with('success', 'Products fetch started!');
    }

    public function getProducts()
    {
        UpdateProducts::dispatch();
        return back()->with('success', 'Products fetch started!');
    }

    public function getProductStocks()
    {
        UpdateProductStockDispatcher::dispatch();
        return back()->with('success', 'Product stock fetch started!');
    }

    public function getStockProducts($stockId)
    {
        SyncStockProducts::dispatch($stockId);
        return back()->with('success', 'Stock products fetch started!');
    }

    public function getDiscounts()
    {
        UpdateProductDiscount::dispatch();
        return back()->with('success', 'Product discounts fetch started!');
    }

    public function getItems()
    {
        UpdateItems::dispatch();
        return back()->with('success', 'Items fetch started!');
    }
}
