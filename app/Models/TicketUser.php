<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;

class TicketUser extends Model
{
    use HasFactory;

    protected $guarded = [];

    protected $appends = [
        'formatted_user'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function formattedUser(): Attribute
    {
        return new Attribute(
            get: fn() => $this->user->full_name
        );
    }
}
