<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class OrderDetail extends Model
{
    use HasFactory,LogsActivity;

    protected $guarded = [];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly([
                'order_id',
                'product_id',
                'quantity',
                'base_price',
                'total_price'
            ]);
        // Chain fluent methods for configuration options
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

	public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

	public function admin(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

	public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function product_stocks()
    {
        return $this->hasMany(ProductStock::class,'product_id','product_id');
    }

    public function order_detail_user_attempts()
    {
        return $this->hasMany(OrderDetailUserAttempt::class);
    }
}
