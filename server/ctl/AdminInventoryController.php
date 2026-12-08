<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Product;
use App\Services\InfinatiIntegrationService;

class AdminInventoryController extends Controller
{
    public function index()
    {
        return view('admin.pages.inventory.index');
    }
    
    public function searchProduct(Request $request,InfinatiIntegrationService $infinatiIntegrationService)
    {
        $product = $infinatiIntegrationService->inventorySearch($request->doc_id,$request->barcode);
        // $barcode = $request->barcode;
        // return 
        // $product = Product::where('barcode', $barcode)->first();
        if(!currentUser()->user_id){
            return response()->json([
                'status' => false,
                'message' => 'თქვენ არ გაქვთ დასკანერების უფლება'
            ]);
        }
        // return $product;
        if(!$product->Successed){
            return response()->json([
                'status' => false,
                'message' => $product->Message
            ]);
        }
        $newQty = $product->Result[0]->Quantity + 1;
		$prod = Product::where('barcode', $request->barcode)->first();
        // return $product;
        $res = $infinatiIntegrationService->updateInventory($request->doc_id,$product->Result[0]->Id, $product->Result[0]->GoodsAccID,$newQty,$product->Result[0]->Cost);
        return response()->json([
            'status' => true,
            'name' => $product->Result[0]->GoodsName,
            'barcode' => $request->barcode,
            'product_id' => $product->Result[0]->GoodsAccID,
            'quantity' => $product->Result[0]->Quantity ?? 1,
            'total' => $newQty,
								'img' => $prod->get_image ?? '',
            'message' => $res->Message
        ]);
    }

    public function updateQuantity(Request $request,InfinatiIntegrationService $infinatiIntegrationService)
    {

        // InventoryItem::updateOrCreate(

        //     [
        //         'document_number' => $request->document_number,
        //         'product_id' => $request->product_id
        //     ],

        //     [
        //         'quantity' => $request->quantity
        //     ]

        // );
        $barcode = $request->product_id;
        if($request->barcode){
            $barcode = $request->barcode;
        }
        $product = $infinatiIntegrationService->inventorySearch($request->document_number,$barcode);
        // return $product;
        if(!$product->Successed){
            return response()->json([
                'status' => false,
                'message' => 'პროდუქტი ვერ მოიძებნა'
            ]);
        }
        $res = $infinatiIntegrationService->updateInventory($request->document_number,$product->Result[0]->Id, $product->Result[0]->GoodsAccID,$request->quantity,$product->Result[0]->Cost);
		$product = $infinatiIntegrationService->inventorySearch($request->document_number,$barcode);
        return response()->json([
            'status' => true,
            'name' => $product->Result[0]->GoodsName,
            'barcode' => $request->product_id,
            'product_id' => $product->Result[0]->GoodsAccID,
            'quantity' => $product->Result[0]->Quantity ?? 1,
            'total' => $request->quantity,
            'message' => $res->Message
        ]);
    }

	public function saveDocumentNumber(Request $request)
	{
	    session([
	        'document_number' => $request->document_number
	    ]);
	
	    // 2 საათიანი ვადა (წუთებში)
	    session()->put('document_number_expires_at', now()->addHours(2));
	
	    return response()->json(['status' => 'ok']);
	}

}
