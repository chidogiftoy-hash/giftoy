<?php

namespace App\Http\Controllers;

use App\Services\GmPickStats as PS;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/**
 * 2026-12-25 (Claude): მძღოლის გასვლის დასრულება: „დავბრუნდი, მანქანა ჩავაბარე“.
 * გასვლა = ამ მძღოლის შეკვეთები, რომლებზეც „გასვლა“ დაჭერილია და რომლებიც ჯერ არცერთ დასრულებულ გასვლაში არ შედის.
 * მძღოლი: შეკვეთაზე გაწერილი (order_delivery_drivers); „მძღოლის გარეშე“ შეკვეთაზე ის, ვინც „გასვლა“ დააჭირა.
 * ერთი დაჭერა ხურავს ყველა შეკვეთას და იმავე მანქანის სხვა გაწერილ მძღოლებსაც. ფოტო არასავალდებულოა.
 * order_deliveries-ს მხოლოდ კითხულობს; წერს gm_delivery_trips და gm_delivery_trip_orders ცხრილებში.
 */
class GmTripController extends Controller
{
    private const LOOK_BACK = 7 * 86400;   // ამაზე ძველ გასვლას აღარ ვთავაზობთ
    private const GAP = 600;               // 10 წუთზე მეტი სხვაობით დაჭერილი „გასვლა“ სხვა გასვლაა

    /** ამ მომხმარებლის ღია მიწოდებები: [order_id, გასვლა ts, მიტანა ts|null, ნომერი, საწყობი], გასვლის დროით */
    public static function open(int $uid, ?int $now = null): array
    {
        $now = $now ?? time();
        $q = DB::table('order_deliveries as d')->leftJoin('orders as o', 'o.id', '=', 'd.order_id')
            ->whereNotNull('d.departed_at')->where('d.departed_at', '>=', date('Y-m-d H:i:s', $now - self::LOOK_BACK))
            ->where(function ($w) use ($uid) {
                $w->whereExists(function ($e) use ($uid) { $e->select(DB::raw(1))->from('order_delivery_drivers as dr')->whereColumn('dr.order_id', 'd.order_id')->where('dr.user_id', $uid); })
                  ->orWhere(function ($x) use ($uid) {
                      $x->where('d.departed_by', $uid)->whereNotExists(function ($e) { $e->select(DB::raw(1))->from('order_delivery_drivers as dr2')->whereColumn('dr2.order_id', 'd.order_id'); });
                  });
            })
            ->whereNotExists(function ($e) use ($uid) { $e->select(DB::raw(1))->from('gm_delivery_trip_orders as t')->whereColumn('t.order_id', 'd.order_id')->where('t.user_id', $uid); })
            ->orderBy('d.departed_at')->orderBy('d.id')
            ->get(['d.order_id', 'd.departed_at', 'd.delivered_at', 'o.order_number', 'o.stock_id']);
        $out = [];
        foreach ($q as $r) { $out[] = [(int) $r->order_id, strtotime($r->departed_at), $r->delivered_at ? strtotime($r->delivered_at) : null, (string) $r->order_number, (int) $r->stock_id]; }
        return $out;
    }

    /** ღია მიწოდებები გასვლებად: ერთად გასული შეკვეთები ერთი გასვლაა */
    public static function clusters(array $open): array
    {
        $c = [];
        foreach ($open as $r) {
            $k = count($c) - 1;
            if ($k >= 0 && $r[1] - $c[$k]['last'] <= self::GAP) { $c[$k]['rows'][] = $r; $c[$k]['last'] = $r[1]; }
            else { $c[] = ['from' => $r[1], 'last' => $r[1], 'rows' => [$r]]; }
        }
        return $c;
    }

    private static function summary(array $cl, int $now): array
    {
        $del = 0; $left = [];
        foreach ($cl['rows'] as $r) { if ($r[2] !== null) { $del++; } else { $left[] = $r[3]; } }
        return ['from' => date('H:i', $cl['from']), 'day' => date('d.m', $cl['from']), 'today' => date('Ymd', $cl['from']) === date('Ymd', $now),
            'sec' => max(0, $now - $cl['from']), 'dur' => PS::dur(max(0, $now - $cl['from'])), 'now' => date('H:i', $now),
            'orders' => count($cl['rows']), 'delivered' => $del, 'left' => array_slice($left, 0, 10)];
    }

    /** აგროვების სიის თავში: ღია გასვლა (თუ არის) და ბოლო 15 წუთში დასრულებული */
    public function mine(Request $request)
    {
        $u = $request->user(); $now = time();
        try {
            $cl = self::clusters(self::open((int) $u->id, $now));
            $res = ['ok' => true, 'open' => null, 'older' => max(0, count($cl) - 1), 'last' => null];
            if ($cl) { $res['open'] = self::summary($cl[count($cl) - 1], $now); }
            else {
                $t = DB::table('gm_delivery_trips')->where('user_id', $u->id)->where('returned_at', '>=', date('Y-m-d H:i:s', $now - 900))->orderByDesc('id')->first();
                if ($t) { $a = strtotime($t->departed_at); $b = strtotime($t->returned_at); $res['last'] = ['from' => date('H:i', $a), 'to' => date('H:i', $b), 'dur' => PS::dur(max(0, $b - $a))]; }
            }
            return response()->json($res);
        } catch (\Throwable $e) {
            return response()->json(['ok' => false]);   // ცხრილი არ არის ან სხვა შეცდომა: ზოლი უბრალოდ არ ჩანს
        }
    }

    /** „დავბრუნდი, მანქანა ჩავაბარე“ */
    public function back(Request $request)
    {
        $request->validate([
            'photos' => 'nullable|array|max:6',
            'photos.*' => 'image|mimes:jpg,jpeg,png,webp|max:8192',
        ], ['photos.max' => 'მაქსიმუმ 6 ფოტო.', 'photos.*.image' => 'ფაილი ფოტო უნდა იყოს.', 'photos.*.max' => 'ფოტო 8 მბ-ზე დიდია.']);
        $u = $request->user(); $now = time();
        $paths = [];
        foreach ((array) $request->file('photos') as $f) { $paths[] = $f->store('delivery-trips/' . (int) $u->id, 'public'); }
        try {
            $made = DB::transaction(function () use ($u, $now, $paths) { return self::close((int) $u->id, $now, $paths); });
        } catch (\Throwable $e) {
            foreach ($paths as $p) { Storage::disk('public')->delete($p); }
            return response()->json(['ok' => false, 'msg' => 'ვერ შეინახა — სცადეთ ხელახლა.'], 422);
        }
        if (!$made) {
            foreach ($paths as $p) { Storage::disk('public')->delete($p); }
            return response()->json(['ok' => false, 'msg' => 'ღია გასვლა არ არის: უკვე დასრულებულია.'], 422);
        }
        return response()->json(['ok' => true, 'from' => date('H:i', $made['from']), 'to' => date('H:i', $now), 'dur' => PS::dur(max(0, $now - $made['from']))]);
    }

    /**
     * ხურავს ამ მომხმარებლის ყველა ღია გასვლას. ბოლო გასვლა იხურება ახლა; უფრო ძველი (დავიწყებული) — ბოლო მიტანის დროით, „ავტომატურად“.
     * იმავე შეკვეთებზე გაწერილ სხვა მძღოლებსაც იგივე გასვლა ეწერებათ. აბრუნებს ბოლო გასვლას ან null-ს. ტრანზაქციაში უნდა გამოიძახო.
     */
    public static function close(int $uid, int $now, array $paths = []): ?array
    {
        $cl = self::clusters(self::open($uid, $now));
        if (!$cl) { return null; }
        $lastIx = count($cl) - 1; $mine = 0;
        foreach ($cl as $ix => $c) {
            $isLast = $ix === $lastIx;
            $end = $now;
            if (!$isLast) { $end = $c['from']; foreach ($c['rows'] as $r) { if ($r[2] !== null && $r[2] > $end) { $end = $r[2]; } } }
            $ids = array_column($c['rows'], 0);
            $by = [$uid => $ids];
            foreach (DB::table('order_delivery_drivers')->whereIn('order_id', $ids)->where('user_id', '!=', $uid)->get(['order_id', 'user_id']) as $r) { $by[(int) $r->user_id][] = (int) $r->order_id; }
            foreach ($by as $driver => $orderIds) {
                $have = DB::table('gm_delivery_trip_orders')->where('user_id', $driver)->whereIn('order_id', $orderIds)->lockForUpdate()->pluck('order_id')->map(fn ($x) => (int) $x)->all();
                $orderIds = array_values(array_diff(array_unique($orderIds), $have));
                if (!$orderIds) { continue; }
                $del = 0; $stock = 0;
                foreach ($c['rows'] as $r) { if (in_array($r[0], $orderIds, true)) { if ($r[2] !== null) { $del++; } $stock = $stock ?: $r[4]; } }
                $ts = date('Y-m-d H:i:s', $now);
                $id = DB::table('gm_delivery_trips')->insertGetId(['user_id' => $driver, 'returned_by' => $uid, 'stock_id' => $stock,
                    'departed_at' => date('Y-m-d H:i:s', $c['from']), 'returned_at' => date('Y-m-d H:i:s', $end), 'orders' => count($orderIds), 'delivered' => $del,
                    'photos' => $isLast && $driver === $uid && $paths ? json_encode(array_values($paths)) : null, 'auto' => $isLast ? 0 : 1, 'created_at' => $ts, 'updated_at' => $ts]);
                foreach ($orderIds as $oid) { DB::table('gm_delivery_trip_orders')->insert(['trip_id' => $id, 'user_id' => $driver, 'order_id' => $oid, 'created_at' => $ts]); }
                if ($driver === $uid) { $mine++; }
            }
        }
        return $mine ? $cl[$lastIx] : null;
    }
}
