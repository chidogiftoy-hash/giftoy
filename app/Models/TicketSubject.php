<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TicketSubject extends Model
{
    use HasFactory;

  protected $guarded = [];

  public function users()
{
    return $this->belongsToMany(User::class, 'ticket_subject_user', 'subject_id', 'user_id');
}

public function tickets()
{
    return $this->hasMany(Ticket::class, 'subject_id');
}
}
