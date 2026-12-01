<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProductStockInventoryLog extends Model
{
    use HasFactory;

    protected $guarded = [];

    protected $casts = [
        'data' => 'array',
        'described_at' => 'datetime',
        'returned_at' => 'datetime',
    ];

    public function describedUser()
    {
        return $this->belongsTo(
            User::class,
            'described_by'
        );
    }

    public function returnedUser()
    {
        return $this->belongsTo(
            User::class,
            'returned_by'
        );
    }
}
