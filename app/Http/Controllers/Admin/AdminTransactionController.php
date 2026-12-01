<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Devadze\FlittPayment\Models\FlittPaymentTransaction;
use App\Models\BogPayTransaction;
use App\Models\TbcPayTransaction;
use App\Models\Address;
use Illuminate\Http\Request;
use App\Services\MessageService;

class AdminTransactionController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function index(Request $request)
    {
        
        return view('admin.pages.transactions');
    }
  
  	public function ajax(Request $request)
    {
        $type = $request->bank;
        $startDate = $request->start_date;
        $endDate = $request->end_date;
        if($type == 'tbc'){
            $transactions = TbcPayTransaction::query()->with('model')->latest();
        }else{
            $transactions = BogPayTransaction::query()->with('model')->latest();
        }
      	
      	
      	if($startDate){
        	$transactions = $transactions->where('created_at','>=', $startDate.' 00:00:00');
        }
      
      	if($endDate){
        	$transactions = $transactions->where('created_at','<=', $endDate.' 23:59:59');
        }


        $parcels = datatables($transactions)
                ->addColumn('transaction_id', function($transaction)use($type){
                    $text = '';
                    if($transaction->our_status == 'refunded'){
                        $user = $transaction->user->full_name ?? '-';
                        $totalAmount = $transaction->amount - $transaction->refunded_amount;
                        $text = '<br> <br> თანხა დაბრუნებულია, კომენტარი: '.$transaction->refund_reason.', თანამშრომელი: '.$user.', დაბრუნებული თანხა: '.$transaction->refunded_amount;
                    }
                    if($type == 'tbc'){
                        return $transaction->pay_id.$text;    
                    }
                    return $transaction->order_id.$text;
                })
                ->addColumn('formatted_order_number', function($transaction)use($type){
                    return $transaction->model->order_number ?? '-';
                    
                    return $delete;
                })
                ->addColumn('transaction_amount', function($transaction){
                    $delete = number_format($transaction->amount, 2).' ლარი';
                    return $delete;
                })
          		->addColumn('formatted_status', function($transaction)use($type){
                    if($transaction->is_paid == 1){
                        return '<span class="badge bg-success">წარმატებული</span>';
                    }else{
                        return '<span class="badge bg-danger">წარუმატებელი</span>';
                    }
                })
          		->addColumn('formatted_date', function($transaction){
                    $delete = $transaction->created_at->format('d.m.Y H:i');
                    return $delete;
                })
                ->addColumn('action', function($data) use ($request){
                    $btn = '';
                  	$tt = "'$request->bank'";
                    if (($request->bank == 'tbc' && $data->is_paid == 1 && $data->our_status != 'refunded') || ($request->bank == 'bog' && $data->is_paid == 1 && $data->our_status != 'refunded')){
                        $btn = '<a class="btn btn-primary " href="javascript:void(0)"
                                   onclick="refundTransaction('.$data->id.','.$tt.')">თანხის დაბრუნება</a>';
                    }
                    
                    return $btn;
                })
                ->rawColumns(['user_detail','formatted_status','action','transaction_id'])
                ->make(true);
      
                

        return $parcels;
    }

    public function sendRefundOtp(Request $request,MessageService $messageService)
    {
        $otp = rand(10000, 99999);

        session([
            'refund_otp' => $otp,
            'refund_otp_expire' => now()->addMinutes(10),
        ]);

        // SMS აქ
        // SmsService::send(auth()->user()->phone, "კოდი: {$otp}");
        $message = "თანხის დაბრუნების კოდი: {$otp}\n\n@giftoy.ge #{$otp}";

        $messageService->sms('595018749',$message);

        return response()->json(['status' => 1]);
    }


    public function refund(Request $request,\App\Services\TbcPayService $tbcPayService,\App\Services\BogPayService $bogPayService)
    {
        if (
            session('refund_otp') != $request->otp_code ||
            now()->gt(session('refund_otp_expire'))
        ) {
            return response()->json([
                'status' => 0,
                'msg' => 'კოდი არასწორია ან ვადაგასულია'
            ]);
        }
        session()->forget(['refund_otp', 'refund_otp_expire']);
        // return $request->all();
      	$id = $request->transaction_id;
        $amount = $request->amount;
        $refundReason = $request->refund_reason;

        if(!$amount){
            return jsonResponse(['status' => 0,'msg' => 'გთხოვთ მიუთითოთ დასაბრუნებელი თანხა']);
        }

        if(!$refundReason){
            return jsonResponse(['status' => 0,'msg' => 'გთხოვთ მიუთითოთ კომენტარი']);
        }

      	if($request->bank == 'tbc'){
        	$tbcTransaction = TbcPayTransaction::findOrFail($id);
            if($amount > $tbcTransaction->amount){
                return jsonResponse(['status' => 0,'msg' => 'დასაბრუნებელი თანხა აღემატება აღნიშნული ტრანზაქციით გადახდილ თანხას']);
            }
          	$response = $tbcPayService->refund($tbcTransaction->pay_id,$amount);
            if($response['httpStatusCode'] == 200){
                $tbcTransaction->update(['our_status' => 'refunded','refunded_amount' => $amount,'refund_reason' => $refundReason,'user_id' => currentUser()->id]);
                return jsonResponse(['status' => 1]);
            }
        }else if($request->bank == 'bog'){
          	$bogTransaction = BogPayTransaction::findOrFail($id);
          	if($amount > $bogTransaction->amount){
                return jsonResponse(['status' => 0,'msg' => 'დასაბრუნებელი თანხა აღემატება აღნიშნული ტრანზაქციით გადახდილ თანხას']);
            }
            $response = $bogPayService->refund($bogTransaction->order_id,$amount);
            if($response['key'] == 'request_received'){
                $bogTransaction->update(['our_status' => 'refunded','refunded_amount' => $amount,'refund_reason' => $refundReason,'user_id' => currentUser()->id]);
                return jsonResponse(['status' => 1]);
            }
            return jsonResponse(['status' => 0,'msg' => 'თანხის დაბრუნება შეუძლებელია, მოხდა გაუთვალისწინებელი შეცდომა!']);
            
        }else{
        	return jsonResponse(['status' => 0,'msg' => 'თანხის დაბრუნება შეუძლებელია']);
        }
        
        
    }
}
