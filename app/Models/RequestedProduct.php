<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RequestedProduct extends Model
{
    protected $fillable = [
        'user_id',
        'stock_id',
        'product_id',
        'description',
        'service_record',
    ];

    protected $casts = ['service_record' => 'array'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function stock()
    {
        return $this->belongsTo(Stock::class);
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }
}
