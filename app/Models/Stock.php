<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Stock extends Model
{
    use HasFactory;

    protected $guarded = [];

    public function product_stocks(){
        return $this->hasMany(ProductStock::class,'stock_id','infinati_stock_id');
    }
}
