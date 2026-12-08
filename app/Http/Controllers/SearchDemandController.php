<?php

namespace App\Http\Controllers;

use App\Services\Demand;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SearchDemandController extends Controller
{
    public function suggest(Request $request)
    {
        $term = $request->validate(['term'=>'required|string|max:80'])['term'];
        return response()->json(Demand::suggestions(trim($term)));
    }

    public function record(Request $request)
    {
        $data = $request->validate(['intent'=>'required|uuid','term'=>'required|string|max:80']);
        $label = trim($data['term']);
        $accepted = Demand::allowed($label);
        if ($accepted) {
            DB::table('catalog_search_events')->insertOrIgnore([
                'intent'=>$data['intent'],'term'=>$label,'created_at'=>now(),
            ]);
        }
        return response()->noContent()->header('X-Demand-Recorded', $accepted ? '1' : '0');
    }
}
