<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrderDiscrepancyPhoto extends Model
{
    protected $fillable = [
        'order_discrepancy_id',
        'path',
    ];

    public function discrepancy()
    {
        return $this->belongsTo(OrderDiscrepancy::class);
    }

    public function getUrlAttribute()
    {
        return asset('storage/' . $this->path);
    }
}