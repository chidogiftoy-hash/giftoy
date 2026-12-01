<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Poll extends Model
{
    use HasFactory;

    protected $guarded = [];

    public function admin(){
        return $this->belongsTo(User::class);
    }

    public function order(){
        return $this->belongsTo(Order::class);
    }

    public function poll_questions(){
        return $this->hasMany(PollQuestion::class);
    }

    public function poll_comments(){
        return $this->hasMany(RatingComment::class);
    }
}
