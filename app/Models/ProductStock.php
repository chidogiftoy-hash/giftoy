<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class ProductStock extends Model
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
}
