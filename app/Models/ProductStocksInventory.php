<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class ProductStocksInventory extends Model
{
    use HasFactory,LogsActivity;

    protected $guarded = [];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly([
                'product_id',
                'stock_id',
                'quantity'
            ]);
        // Chain fluent methods for configuration options
    }

    public function stock(){
        return $this->belongsTo(Stock::class,'stock_id','infinati_stock_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
