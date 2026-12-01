<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrderDiscrepancy extends Model
{
    protected $fillable = [
        'order_id',
        'order_detail_id',
        'product_id',
        'sender_stock_id',
        'receiver_stock_id',
        'sender_user_id',
        'receiver_user_id',
        'responsible_user_id',
        'reported_by',
        'expected_quantity',
        'actual_quantity',
        'attempt_count',
        'comment',
        'status',
        'resolved_at',
    ];

    protected $casts = [
        'resolved_at' => 'datetime',
    ];

    public function photos()
    {
        return $this->hasMany(OrderDiscrepancyPhoto::class);
    }

    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    public function orderDetail()
    {
        return $this->belongsTo(OrderDetail::class);
    }

    public function comments()
    {
        return $this->hasMany(DiscrepancyComment::class,'discrepancy_id')->oldest();
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function reporter()
    {
        return $this->belongsTo(User::class, 'reported_by');
    }

    public function senderStock()
    {
        return $this->belongsTo(Stock::class, 'sender_stock_id');
    }

    public function receiverStock()
    {
        return $this->belongsTo(Stock::class, 'receiver_stock_id');
    }

    public function senderUser()
    {
        return $this->belongsTo(User::class, 'sender_user_id');
    }

    public function receiverUser()
    {
        return $this->belongsTo(User::class, 'receiver_user_id');
    }
}