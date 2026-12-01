<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DiscrepancyComment extends Model
{
    protected $fillable = ['discrepancy_id', 'user_id', 'body'];

    public function discrepancy()
    {
        return $this->belongsTo(Discrepancy::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}