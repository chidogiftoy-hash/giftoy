<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\SubCategory;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Stock;
use App\Models\User;
use App\Models\Order;
use App\Models\CustomerBonus;
use App\Services\InfinatiIntegrationService;
use Illuminate\Support\Str;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Illuminate\Support\Facades\URL;
use App\Services\MessageService;
use App\Jobs\UpdateProductStockDispatcher;
use App\Jobs\SyncStockProducts;

class InfinatiController extends Controller
{
    public function getCategories(InfinatiIntegrationService $infinatiIntegrationService)
    {
        abort(404);
        // Category::truncate();
        $categories = $infinatiIntegrationService->getCategories();
        $categories = collect($categories->object()->Result)->filter(function ($item) {
            return $item->ListID != 0;
        });

        $apiCategoryIds = $categories->pluck('ListID')->toArray();

        foreach ($categories as $category){
            Category::updateOrCreate([
                'infinati_category_id' => $category->ListID,
                'type' => 1
            ],[
                'title' => $category->ListName,

                'show_main' => 0
            ]);
        }

    }

    public function getGroups(InfinatiIntegrationService $infinatiIntegrationService)
    {
        abort(404);
        // Category::truncate();
        $categories = $infinatiIntegrationService->getGroups();
        $categories = collect($categories->object()->Result)->filter(function ($item) {
            return $item->ListID != 0;
        });

        $apiCategoryIds = $categories->pluck('ListID')->toArray();

        foreach ($categories as $category){
            Category::updateOrCreate([
                'infinati_category_id' => $category->ListID,
                'type' => 2
            ],[
                'title' => $category->ListName,
                
                'show_main' => 1
            ]);
        }
        
    }

    public function fetchUsers(InfinatiIntegrationService $infinatiIntegrationService)
    {
        $users = collect($infinatiIntegrationService->getUsers()->Result);
        //return $users;
        foreach($users as $user){
            echo $user->FirstName.' - '.$user->PrivateN.'<br>';
            User::where('personal_num',$user->PrivateN)->update(['user_id' => $user->UserID]);
        }
    }

    public function getSubCategories(InfinatiIntegrationService $infinatiIntegrationService)
    {

        $uploadedCategories = Category::all();
        $categories = $infinatiIntegrationService->getCategories();
        $groupedData = collect($categories->object()->Result)->filter(function ($item) {
            return $item->ParentID != 0;
        })->groupBy('ParentID');

        if(count($groupedData) > 0){
            // SubCategory::truncate();
            // info($groupedData);
            foreach($groupedData as $key => $models){
                $brand = $uploadedCategories->firstWhere('infinati_category_id',$key);

                if($brand){
                    foreach($models as $model){
                        SubCategory::updateOrCreate([
                            'infinati_category_id' => $brand->infinati_category_id,
                            'infinati_sub_category_id' => $model->ListID,
                        ],[
                            'category_id' => $brand->id,
                            'title' => $model->ListName
                        ]);
                    }
                }
            }
        }

    }

    public function getStocks(InfinatiIntegrationService $infinatiIntegrationService)
    {
        $stocks = $infinatiIntegrationService->getStocks();
        // return $stocks;
        foreach ($stocks['Result'] as $stock){
            // if(str_contains($stock['StockName'],'N')){
                echo "$stock[StockID] - $stock[StockName] - $stock[StockAddress] <br>";
            // }
            // Stock::updateOrCreate(['infinati_stock_id' => $category['StockID'],],[
            //     'title' => $category['StockName'],
            //     'address' => $category['StockAddress']
            // ]);
        }
    }

    public function getProducts(InfinatiIntegrationService $infinatiIntegrationService)
    {
        $products = $infinatiIntegrationService->getProducts();
//        return $products->Result;
        foreach ($products->Result as $key => $product){
            $groupCategory = Category::where('type',2)->where('title', trim($product->GroupName))
                ->first();

            $category = Category::where('type',1)->where('title', trim($product->CategoryName))->first();
            if($category && $groupCategory){
                $category->update(['parent_id' => $groupCategory->infinati_category_id]);
            }
            // echo "$product->BarCode - $product->GroupName - $product->Price <br>";
            if($product->Price){
                $subCategory = SubCategory::where('title',$product->GroupName)->first();
                $slug = Str::slug(translit($product->GoodsName),'-');
                Product::updateOrCreate([

                    'product_id' => $product->GoodsID,
                ],[
                    'barcode' => $product->BarCode,
                    'category_id' => (($category) ? $category->infinati_category_id : null),
                    'barcodes' => $product->BarCodes	?? null,
                    'title' => $product->GoodsName,
                    'price' => $product->Price,
                    'slug' => $slug
                ]);
            }
        }
    }

    public function getProductStock(InfinatiIntegrationService $infinatiIntegrationService)
    {
        $stocks = Stock::where('is_published',1)->get();
        foreach ($stocks as $stock){
            SyncStockProducts::dispatch($stock->infinati_stock_id);
        }
//		UpdateProductStockDispatcher::dispatch();
//		 return $infinatiIntegrationService->getProductStocks(580911);
        // $products = Product::select('id','product_id')->whereNotNull('img')->get();
        // // return $products;
        // foreach ($products as $product){
        //     // echo "$product->product_id <br>";
        //     $productStocks = $infinatiIntegrationService->getProductStocks($product->product_id);
        //     foreach ($productStocks['Result'] as $productStock){
        //         $stock = Stock::where('infinati_stock_id',$productStock['StockID'])->first();
        //         if($stock){
        //             ProductStock::updateOrCreate([
        //                 'product_id' => $product->id,

        //                 'stock_id' => $productStock['StockID'],
        //             ],
        //             [
        //                 'product_acc_id' => $productStock['GoodsAccID'],
        //                 'quantity' => $productStock['Saldo']
        //             ]);
        //         }
        //     }
        // }
    }

    public function assignInfinatiCustomers(InfinatiIntegrationService $infinatiIntegrationService){
        $users = User::whereNull('acc_id')->orWhere('acc_id',0)->where('profile_finished',1)->get();
        foreach($users as $user){
            $acc = collect($infinatiIntegrationService->getCustomers()->Result)->where('OrgTaxID',$user->personal_num)->first();
            $accId = null;
            if($acc){
                // if($acc->AccID != 0){
                    $accId = $acc->AccID;
                // }else{
                //     $assign = $infinatiIntegrationService->assignCustomer($acc->OrgID,$user->personal_num);
                //     // info($assign);
                //     if($assign){
                //         $accId = $assign;
                //     }
                // }

            }
            $user->update(['acc_id' => $accId]);
        }
    }

    public function fetchUserOrders(InfinatiIntegrationService $infinatiIntegrationService){
        $acc = collect($infinatiIntegrationService->getUserOrders()->Result)->where('CustomerAccID','!=',0);
        // return $acc;
        if(count($acc) > 0){
            $jsonData = $acc->groupBy('DocID');
            foreach($jsonData as $key => $data){
                if(!Order::where('order_number',$key)->exists()){
                    $user = User::where('acc_id',$data[0]->CustomerAccID)->first();
                    if($user){
                        $shipping_address= [
                            'firstname' => $user->name,
                            'lastname'  => $user->surname,
                            'mobile'    => $user->tel,
                        ];
                        $order1 = Order::create([
                            'user_id' => $user->id,
                            'order_number' => $key,
                            'order_type' => 4,
                            'shipping_address' => json_encode($shipping_address),
                            'payment_method' => 2,
                            'payment_status' => 2,
                            'ordered_at' => Carbon::parse($data[0]->FormTime)->format('Y-m-d H:i:s'),
                            'status' => 4
                        ]);
                        foreach($data as $order){
                            $product = Product::where('barcode',$order->BarCode)->first();
                            if($product){
                                $order1->order_details()->create([
                                    'product_id' => $product->id,
                                    'quantity' => $order->Quantity,
                                    'base_price' => $order->AmountR,
                                    'total_price' => $order->AmountR
                                ]);
                            }
                        }
                        $totalPrice = $order1->order_details()->sum('total_price');
                        if($user->parent_user_id){
                            $influencerPercent = 5;
                            $bonusBalanceInfluencer = (number_format($totalPrice, 2) * $influencerPercent) / 100;
                            $influencerBonus = $user->influencer->bonus_balance + number_format($bonusBalanceInfluencer,2);
                            $user->influencer()->update(['bonus_balance' => $influencerBonus]);

                            CustomerBonus::create([
                                'user_id' => $user->parent_user_id,
                                'status' => 1,
                                'comment' => 'ბონუსის დარიცხვა ('.$bonusBalanceInfluencer.'), შეკვეთა ID: '.$order1->order_number.', მომხმარებელი: '.$user->full_name.' - '.$user->personal_num,
                                'date' => Carbon::today(),
                            ]);
                        }
                    }
                }
            }
        }
    }

    public function orderCallback(Request $request,InfinatiIntegrationService $infinatiIntegrationService,MessageService $messageService){
        // if($request->ip() != '212.58.114.21'){
            // info($request->all());
            // return;
        // }

        $acc = collect($infinatiIntegrationService->getOrderData($request->docID)->Result)->where('CustomerAccID','!=',0);
        // return $acc;
        if(count($acc) > 0){
            $jsonData = $acc;


                if(!Order::where('order_number',$request->docID)->exists()){
                    $user = User::where('acc_id',$jsonData[0]->CustomerAccID)->first();
                    // $user = User::findOrFail(16);
                    if($user){
                        $shipping_address= [
                            'firstname' => $user->name,
                            'lastname'  => $user->surname,
                            'mobile'    => $user->tel,
                        ];
                        $stock = Stock::where('infinati_stock_id',$jsonData[0]->StockID)->first();
                        $admin = User::where('user_id',$jsonData[0]->UserId)->first();
                        $order1 = Order::create([
                            'user_id' => $user->id,
                            'admin_id' => $admin->id ?? null,
                            'order_number' => $request->docID,
                            'stock_id' => $stock->id ?? null,
                            'employee_name' => $jsonData[0]->UserName,
                            'order_type' => 4,
                            'shipping_address' => json_encode($shipping_address),
                            'payment_method' => 2,
                            'payment_status' => 2,
                            'ordered_at' => Carbon::parse($jsonData[0]->CreatedOn)->format('Y-m-d H:i:s'),
                            'status' => 4
                        ]);
                        foreach($jsonData as $order){
                            $product = Product::where('barcode',$order->BarCode)->first();
                            if($product){
                                $order1->order_details()->create([
                                    'product_id' => $product->id,
                                    'quantity' => $order->Quantity,
                                    'base_price' => $order->Price,
                                    'total_price' => $order->Amount
                                ]);
                            }
                        }

                        $url = URL::temporarySignedRoute(
                            'order.receipt',
                            Carbon::now()->addDays(365),
                            ['order' => $order1->id]
                        );

                        $messageService->sms($user->tel,'იხილეთ თქვენი შენაძენის სმს ქვითარი: '.$url);
                        $response = $infinatiIntegrationService->getCard($user->personal_num);
                        // თუ API აბრუნებს JSON string-ს
                        if (is_string($response)) {
                            $response = json_decode(
                                $response,
                                true,
                                512,
                                JSON_THROW_ON_ERROR
                            );
                        }

                        // თუ API აბრუნებს object-ს
                        if (is_object($response)) {
                            $response = json_decode(
                                json_encode($response, JSON_THROW_ON_ERROR),
                                true,
                                512,
                                JSON_THROW_ON_ERROR
                            );
                        }
                        $resultId = $response['ResultId'] ?? null;
                        $success = $response['Successed'] ?? null;
                        if ($resultId === 0 && $success === true) {
                            $cards = $response['Result'] ?? [];
                            // $totalPrice = $order1->order_details()->sum('total_price');
                            // if($user->parent_user_id){
                            //     $influencerPercent = 5;
                             $bonusBalanceInfluencer = $cards[0]['P'];
                             info($bonusBalanceInfluencer);
                             $user->update(['bonus_balance' => $bonusBalanceInfluencer]);
                            //     $influencerBonus = $user->influencer->bonus_balance + number_format($bonusBalanceInfluencer,2);
                            //     $user->influencer()->update(['bonus_balance' => $influencerBonus]);

                             CustomerBonus::create([
                                 'user_id' => $user->id,
                                 'status' => 1,
                                 'comment' => 'ბონუსის დარიცხვა ('.$bonusBalanceInfluencer.'), შეკვეთა ID: '.$order1->order_number.', მომხმარებელი: '.$user->full_name.' - '.$user->personal_num,
                                 'date' => Carbon::today(),
                             ]);
                        }
                    }
                }
            // }
        }
    }
}
