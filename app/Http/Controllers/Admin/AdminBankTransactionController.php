<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BogTransaction;
use App\Models\BogPayTransaction;
use App\Models\Address;
use Illuminate\Http\Request;


class AdminBankTransactionController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth:admin');
    }

    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function index(Request $request)
    {
        $startDate = $request->start_date;
      	$endDate = $request->end_date;
      	$transactionSum = BogTransaction::where('status','success')->when(!empty($request->start_date), function($query) use ($request){
                return $query->where('created_at','>=', $request->start_date.' 00:00:00');
            })->when(!empty($request->end_date), function($query) use ($request){
                return $query->where('created_at','<=', $request->end_date.' 23:59:59');
            })->sum('amount');

        $transactionSumNew = BogPayTransaction::where('is_paid',1)->where('status','completed')->when(!empty($request->start_date), function($query) use ($request){
                return $query->where('created_at','>=', $request->start_date.' 00:00:00');
            })->when(!empty($request->end_date), function($query) use ($request){
                return $query->where('created_at','<=', $request->end_date.' 23:59:59');
            })->sum('amount');
      	
        return view('adminadmin.payment.bank_transaction', compact('startDate','endDate','transactionSum','transactionSumNew'));
    }
  
  	public function ajax(Request $request)
    {
        $type = $request->bank;
        $startDate = $request->start_date;
        $endDate = $request->end_date;
        if($type == 'bog_new'){
            $transactions = BogPayTransaction::query()->with('user')->latest();
        }else{
            $transactions = BogTransaction::query()->with('user')->latest();
        }
      	
      	
      	if($startDate){
        	$transactions = $transactions->where('created_at','>=', $startDate.' 00:00:00');
        }
      
      	if($endDate){
        	$transactions = $transactions->where('created_at','<=', $endDate.' 23:59:59');
        }


        $parcels = datatables($transactions)
                ->addColumn('user_detail', function($transaction)use($type){
                    if($type == 'bog_new'){
                        $delete = $transaction->model->details ?? '-';
                    }else{
                        $delete = $transaction->user->details ?? '-';
                    }
                    
                    return $delete;
                })
                ->addColumn('transaction_amount', function($transaction){
                    $delete = number_format($transaction->amount, 2).' ლარი';
                    return $delete;
                })
          		->addColumn('trans_status', function($transaction)use($type){
                    if($type == 'bog_new'){
                        if($transaction->status == 'completed'){
                            return '<span class="badge badge-success">წარმატებული</span>';
                        }elseif($transaction->status == 'rejected'){
                            return '<span class="badge badge-danger">წარუმატებელი</span>';
                        }else{
                            return '';
                        }
                    }else{
                        if($transaction->status == 'success'){
                            return '<span class="badge badge-success">წარმატებული</span>';
                        }elseif($transaction->status == 'error'){
                            return '<span class="badge badge-danger">წარუმატებელი</span>';
                        }else{
                            return '';
                        }
                    }


                    
                })
          		->addColumn('formatted_date', function($transaction){
                    $delete = $transaction->formatted_date;
                    return $delete;
                })
                ->rawColumns(['user_detail','trans_status'])
                ->make(true);
      
                

        return $parcels;

    }
}
