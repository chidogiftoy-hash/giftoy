<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Rappasoft\LaravelAuthenticationLog\Traits\AuthenticationLoggable;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use Carbon\Carbon;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable,LogsActivity,AuthenticationLoggable;
    use HasRoles { hasRole as protected spatieHasRole; }

    /**
     * მენეჯერს და დირექტორს ადმინისტრატორის ყველა ფუნქცია აქვს:
     * სადაც კოდი ამოწმებს „ადმინისტრატორს", ეს სამივე როლი გადის.
     * კონკრეტული ფუნქციების გამორთვა — App\Services\GmFunctions (მხოლოდ დირექტორი ცვლის).
     */
    public function hasRole($roles, ?string $guard = null): bool
    {
        if (is_string($roles) && $roles === 'ადმინისტრატორი') {
            return $this->roles->contains(fn ($r) => in_array($r->name, ['ადმინისტრატორი', 'მენეჯერი', 'დირექტორი'], true));
        }
        return $this->spatieHasRole($roles, $guard);
    }

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'parent_user_id',
        'promo_code',
        'name',
        'surname',
        'personal_num',
        'tel',
        'email',
        'stock_id',
        'user_id',
        'birthdate',
        'city_id',
        'acc_id',
        'is_admin',
        'address',
        'profile_photo',
        'incfluencer_discount',
        'user_discount',
        'wholesale_discount',
        'company_name',
        'device_os',
        'gender',
        'identification_code',
        'bonus_balance',
        'password',
        'iban_code',
        'profile_finished'
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
    ];

    protected $appends = [
        'full_name',
        'orders_count',
        'city_title',
        'formatted_date'
    ];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly([
                'parent_user_id',
                'promo_code',
                'name',
                'surname',
                'personal_num',
                'tel',
                'email',
                'stock_id',
                'acc_id',
                'address',
                'incfluencer_discount',
                'user_discount',
                'wholesale_discount',
                'company_name',
                'identification_code',
                'bonus_balance',
                'password',
                'profile_finished'
            ]);
        // Chain fluent methods for configuration options
    }

    public function fullName(): Attribute
    {
        $fullName = $this->name.' '.$this->surname;
        return new Attribute(
            get: fn($value) => $fullName
        );
    }

    public function cityTitle(): Attribute
    {
        $city = $this->city->city_ka ?? '';
        return new Attribute(
            get: fn($value) => $city
        );
    }

    public function getRatingStatistics()
    {
        $maxScore = 20;

        $polls = $this->polls()
            ->with('poll_questions:id,poll_id,rating')
            ->get();

        // ყველა მიღებული ქულის ჯამი
        $totalScore = $polls
            ->flatMap(fn ($poll) => $poll->poll_questions)
            ->sum('rating');

        // რამდენმა მომხმარებელმა შეაფასა / რამდენი Poll არსებობს
        $ratingCount = $polls->count();

        $percentage = $ratingCount > 0
            ? ($totalScore / $ratingCount / $maxScore) * 100
            : 0;

        return [
            'total_score' => $totalScore,
            'rating_count' => $ratingCount,
            'max_score' => $maxScore,
            'percentage' => round($percentage, 2),
        ];
    }

    public function ordersCount(): Attribute
    {
        return new Attribute(
            get: fn($value) => $this->orders()->where('payment_status',2)->count()
        );
    }

    public function formattedDate(): Attribute
    {
        return new Attribute(
            get: fn($value) => Carbon::parse($this->created_at)->format('d.m.Y H:i')
        );
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function polls(): HasMany
    {
        return $this->hasMany(Poll::class,'admin_id','id')->where('created_at', '>=', now()->subMonth());
    }

    public function sub_users(): HasMany
    {
        return $this->hasMany(User::class,'parent_user_id','id');
    }

    public function customer_bonuses(): HasMany
    {
        return $this->hasMany(CustomerBonus::class);
    }
    
    public function influencer(): BelongsTo
    {
        return $this->belongsTo(User::class,'parent_user_id','id');
    }
    
    public function stock(): BelongsTo
    {
        return $this->belongsTo(Stock::class);
    }
    
    public function city(): BelongsTo
    {
        return $this->belongsTo(City::class);
    }
}
