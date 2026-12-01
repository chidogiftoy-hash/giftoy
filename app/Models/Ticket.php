<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Ticket extends Model
{
    use HasFactory;

    protected $guarded = [];

    public function ticket_messages()
    {
        return $this->hasMany(TicketMessage::class);
    }

    public function ticket_status_logs()
    {
        return $this->hasMany(TicketStatusLog::class);
    }

    public function ticket_view_logs()
    {
        return $this->hasMany(TicketViewLog::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function users()
    {
        return $this->belongsToMany(User::class, 'ticket_users', 'ticket_id', 'user_id')->withPivot('is_unread');
    }

  public function subject()
{
    return $this->belongsTo(TicketSubject::class, 'subject_id');
}

}
