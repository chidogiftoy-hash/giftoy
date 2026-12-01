<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Stock;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;
use Illuminate\Support\Facades\Http;

class AdminStockController extends Controller
{
    public function index(): View
    {
        $stocks = Stock::query()->where('is_published',1)->orderBy('sort_order','asc')->get();
        return view('admin.pages.settings.stocks.index',compact('stocks'));
    }

    public function getStocksForAjax(): JsonResponse
    {
        return Datatables()->of(Stock::query()->where('is_published',1)->orderBy('address','asc'))
            ->addIndexColumn()
            ->addColumn('action', function ($data) {
//                $html = '';
                $html = $btn = '';
                // if (currentUser()->can('blog-edit')) {
                    $html .= $btn . ' <a class="btn btn-primary shadow btn-xs sharp mr-1" href="'.route('admin.settings.stocks.edit',$data->id).'"><i class="fa fa-edit"></i></a>';
                    $html .= $btn . ' <a class="btn btn-primary shadow btn-xs sharp mr-1" href="'.route('admin.sync.stock.products',$data->infinati_stock_id).'">ნაშთის განახლება</a>';
                // }
                // if (currentUser()->can('blog-delete')) {
                    // $html .= $btn . ' <a class="btn btn-danger shadow btn-xs sharp mr-1" href="javascript:void(0)" onclick="deleteService(' . $data->id . ')"><i class="fa fa-trash"></i></a>';
                // }


                return $html;
            })
            ->rawColumns(['role', 'action'])
            ->make(true);
    }


    public function edit($id): View
    {
        $stock = Stock::findOrFail($id);
        return view('admin.pages.settings.stocks.edit',compact('stock'));
    }

    public function sort(Request $request)
    {
        $request->validate([
            'stocks' => ['required', 'array'],
            'stocks.*' => ['required', 'integer', 'exists:stocks,id'],
        ]);

        foreach ($request->stocks as $index => $stockId) {
            Stock::where('id', $stockId)->update([
                'sort_order' => $index + 1,
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'საწყობების რიგითობა განახლდა'
        ]);
    }

    public function update(Request $request,$id)
    {
        // $response = Http::get($request->link);
        // $finalUrl = $response->effectiveUri();

        // Extract coordinates from the final URL
        // $coordinates = $this->extractCoordinates($finalUrl);
        // return $coordinates;
        Stock::findOrFail($id)->update($request->all());

        return redirect()->to(route('admin.settings.stocks.index'))->with('success','ფილიალი წარმატებით განახლდა!');
    }

    private function extractCoordinates($url)
    {
        // Assuming the final URL is in the form https://www.google.com/maps/place/...
        // We need to extract the lat and lng from the URL
        $pattern = '/@(-?\d+\.\d+),(-?\d+\.\d+),/';
        if (preg_match($pattern, $url, $matches)) {
            return [
                'lat' => floatval($matches[1]),
                'lng' => floatval($matches[2])
            ];
        }
        return null;
    }

    public function delete(Request $request): JsonResponse
    {
        try {
            Service::findOrFail($request->id)->delete();
            return jsonResponse(['status' => 1]);
        } catch (\Exception $exception){
            return jsonResponse(['status' => 0]);
        }
    }
}
