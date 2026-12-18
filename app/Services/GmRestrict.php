<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * საიტის მომხმარებლის გაფრთხილება და ანგარიშის შეზღუდვა (საიტის წესები, მუხლი 3).
 * მომხმარებელი ხედავს მხოლოდ ზოგად ტექსტს — „საიტის წესების შესაძლო დარღვევა".
 */
class GmRestrict
{
    const T = 'gm_customer_restrictions';
    const A = 'gm_customer_appeals';
    const WHATSAPP = '995577117511';

    protected static array $cache = [];

    public static function flush(): void
    {
        self::$cache = [];
    }

    public static function reasons(): array
    {
        return [
            '3.1'  => 'ბარათის გადაცემა ან სხვისი ბარათის გამოყენება',
            '3.2'  => 'შემოწმებისთვის ხელის შეშლა მაღაზიაში',
            '3.3'  => 'ყალბი ან არასწორი ინფორმაცია',
            '3.4'  => 'შეურაცხყოფა ან სიძულვილის ენა',
            '3.5'  => 'აგიტაცია ან წესრიგის დარღვევა მაღაზიაში',
            '3.6'  => 'კონფლიქტის შექმნა მაღაზიაში',
            '3.7'  => 'არაკეთილსინდისიერი შეკვეთები',
            '3.8'  => 'აქციების ბოროტად გამოყენება',
            '3.9'  => 'თაღლითობა გადახდისას',
            '3.10' => 'შემოწმებაზე უარი და უსაფუძვლო დაბრუნება',
            '3.11' => 'სხვა',
        ];
    }

    public static function scopes(): array
    {
        return ['order' => 'შეკვეთა', 'review' => 'შეფასება', 'card' => 'ფასდაკლების ბარათი', 'login' => 'შესვლა მთლიანად'];
    }

    public static function types(): array
    {
        return ['warning' => 'გაფრთხილება', 'temporary' => 'დროებითი', 'full' => 'სრული'];
    }

    public static function scopeText(?string $s): string
    {
        return ['order' => 'შეკვეთის გაკეთება', 'review' => 'შეფასების დაწერა', 'card' => 'ფასდაკლების ბარათის გამოყენება', 'login' => 'ანგარიშით სარგებლობა'][$s] ?? 'ანგარიშით სარგებლობა';
    }

    /** აქტიური შეზღუდვები (გაფრთხილების გარდა). */
    public static function active(int $uid)
    {
        if (array_key_exists($uid, self::$cache)) {
            return self::$cache[$uid];
        }
        $now = now();
        return self::$cache[$uid] = DB::table(self::T)
            ->where('user_id', $uid)->where('type', '!=', 'warning')->whereNull('lifted_at')
            ->where(function ($q) use ($now) { $q->whereNull('ends_at')->orWhere('ends_at', '>', $now); })
            ->orderByDesc('id')->get();
    }

    /** ბოლო გაფრთხილება (60 დღე). */
    public static function recentWarning(int $uid)
    {
        return DB::table(self::T)->where('user_id', $uid)->where('type', 'warning')->whereNull('lifted_at')
            ->where('created_at', '>', now()->subDays(60))->orderByDesc('id')->first();
    }

    /** ის, რაც მომხმარებელს ჯერ არ უნახავს (ფანჯრისთვის). */
    public static function unseen(int $uid)
    {
        return DB::table(self::T)->where('user_id', $uid)->whereNull('acknowledged_at')->whereNull('lifted_at')
            ->where('created_at', '>', now()->subDays(60))
            ->where(function ($q) { $q->whereNull('ends_at')->orWhere('ends_at', '>', now()); })
            ->orderByDesc('id')->first();
    }

    /** „ჩემი ანგარიშის" მენიუსთვის: სულ რამდენი (12 თვე) და რამდენი ახალი. */
    public static function menuInfo(int $uid): array
    {
        $base = DB::table(self::T)->where('user_id', $uid)->where('created_at', '>', now()->subDays(365));
        $total = (clone $base)->count();
        $new = $total ? (clone $base)->whereNull('acknowledged_at')->whereNull('lifted_at')
            ->where(function ($q) { $q->whereNull('ends_at')->orWhere('ends_at', '>', now()); })->count() : 0;
        return ['total' => $total, 'new' => $new];
    }

    public static function isStaff($user): bool
    {
        try {
            $staff = ['ადმინისტრატორი', 'მენეჯერი', 'დირექტორი', 'თანამშრომელი', 'საწყობის თანამშრომელი', 'ინფლუენსერი', 'SEO მენეჯერი', 'System Administrator'];
            return $user->roles->pluck('name')->intersect($staff)->isNotEmpty();
        } catch (\Throwable $e) {
            return false;
        }
    }

    public static function untilText($r): string
    {
        return $r->ends_at ? \Carbon\Carbon::parse($r->ends_at)->format('d.m.Y H:i') : '';
    }

    public static function sms(int $uid, string $text): void
    {
        try {
            $u = DB::table('users')->where('id', $uid)->first();
            if ($u && $u->tel) {
                app(MessageService::class)->sms($u->tel, $text);
            }
        } catch (\Throwable $e) {
            Log::warning('gm-restrict sms: ' . $e->getMessage());
        }
    }
}
