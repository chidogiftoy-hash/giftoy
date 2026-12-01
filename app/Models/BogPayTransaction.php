<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BogPayTransaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'locale',
        'model_id',
        'model_type',
        'user_id',
        'our_status',
        'refunded_amount',
        'refund_reason',
        'amount',
        'order_id',
        'is_paid',
        'status',
        'completed_at'
    ];

    public function model()
    {
        return $this->morphTo();
    }

    public function user(){
        return $this->belongsTo(User::class);
    }
}
