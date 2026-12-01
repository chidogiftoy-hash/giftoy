<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class OrderDetailUserAttempt extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_detail_id',
        'user_id',
        'expected_quantity',
        'entered_quantity',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
