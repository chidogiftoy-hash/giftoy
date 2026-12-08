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

    // 2026-12-08: „პრობლემის დაფიქსირება“ (ზედა პანელის „პრობლემა“ ღილაკი) — ცალკე ჩამონათვალი HR-ის „პრობლემებში“.
    // ეს შეტყობინებები საკითხების სიებში არ ჩანს და მათზე SMS არ იგზავნება.
    public const GM_BUG = 'პრობლემის დაფიქსირება';

    public static function gmNotBug($q)
    {
        return $q->where(fn ($w) => $w->whereNull('tickets.title')->orWhere('tickets.title', '!=', self::GM_BUG))
            ->whereDoesntHave('subject', fn ($s) => $s->where('title', self::GM_BUG));
    }

    public static function gmOnlyBug($q)
    {
        return $q->where(fn ($w) => $w->where('tickets.title', self::GM_BUG)
            ->orWhereHas('subject', fn ($s) => $s->where('title', self::GM_BUG)));
    }

    public function gmIsBug(): bool
    {
        return $this->title === self::GM_BUG || optional($this->subject)->title === self::GM_BUG;
    }

    // SMS-ის გარეშე: იგივე სერვისი, მაგრამ sms() არაფერს აგზავნის.
    public static function gmSilentSms(): \App\Services\MessageService
    {
        return new class extends \App\Services\MessageService {
            public function sms($destination, $text)
            {
                return null;
            }
        };
    }

}
