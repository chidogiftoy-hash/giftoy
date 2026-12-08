<?php

namespace App\Support;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Puts confirmed promotions of the planner (storage/app/gt-promo.json) into force on the site.
 *
 * The shop already has its own "hot offer" price (products.is_hot_offer + hot_offer_price) that
 * every price on the site, the cart and the orders read through Product::sale_price. While a
 * confirmed promotion is in force its price is written there; when the promotion ends, is stopped
 * or no longer covers the product, the values that were there before are put back.
 *
 * What was changed is remembered in storage/app/gt-promo-applied.json, so nothing is lost if the
 * process stops halfway. Removing the GtPromoTick middleware switches this off (prices that are
 * in force at that moment stay until restored by one more run of sync()).
 */
class GtPromoApply
{
    private const SRC = 'app/gt-promo.json';
    private const STATE = 'app/gt-promo-applied.json';
    private const NEXT = 'app/gt-promo-next.txt';
    private const TOP = 'app/gt-promo-top.json';
    private const LOCK = 'app/gt-promo-apply.lock';
    private const ZONE = 'Asia/Tbilisi';

    /** Cheap check on a request; does the work at most once a minute and one process at a time. */
    public static function tick(): void
    {
        $next = storage_path(self::NEXT);
        try {
            if (time() < (int) @file_get_contents($next)) {
                return;
            }
            $lock = @fopen(storage_path(self::LOCK), 'c');
            if (! $lock) {
                return;
            }
            if (! flock($lock, LOCK_EX | LOCK_NB)) {
                fclose($lock);

                return;
            }
            try {
                @file_put_contents($next, (string) (time() + 120));
                $wait = self::sync();
                @file_put_contents($next, (string) (time() + $wait));
            } finally {
                flock($lock, LOCK_UN);
                fclose($lock);
            }
        } catch (\Throwable $e) {
            report($e);
            @file_put_contents($next, (string) (time() + 300));
        }
    }

    /** After a promotion is confirmed, stopped or changed: the next request re-checks the prices. */
    public static function invalidate(): void
    {
        @unlink(storage_path(self::NEXT));
    }

    /** Products whose promotion price is in force now: id => [was_hot, was_price, set, base, flags, slot, hero]. */
    public static function applied(): array
    {
        $raw = @file_get_contents(storage_path(self::STATE));
        $data = $raw ? json_decode($raw, true) : null;

        return is_array($data) ? $data : [];
    }

    /** Brings the site prices in line with the promotions in force; returns seconds until the next check. */
    public static function sync(): int
    {
        $state = self::applied();
        $raw = @file_get_contents(storage_path(self::SRC));
        $data = $raw ? json_decode($raw) : null;
        $items = (is_object($data) && is_array($data->items ?? null)) ? $data->items : [];

        $now = Carbon::now(self::ZONE);
        $today = $now->format('Y-m-d');
        $time = $now->format('H:i');
        $dow = (int) $now->dayOfWeek;

        $rules = [];
        $upcoming = false;
        // the next moment anything can change: a window opens or closes today, or the day changes
        $marks = ['24:00'];
        foreach ($items as $c) {
            if (! is_object($c) || ($c->phase ?? null) !== 'confirmed' || ! is_array($c->rules ?? null)) {
                continue;
            }
            $end = $c->end ?? null;
            if ($end !== null && $end < $today) {
                continue;
            }
            $upcoming = true;
            if (($c->start ?? '9999') > $today || ! in_array($dow, array_map('intval', (array) ($c->week ?? [])), true)) {
                continue;
            }
            foreach ($c->rules as $r) {
                if (! is_object($r) || ! is_array($r->ids ?? null)) {
                    continue;
                }
                $hours = null;
                if (! empty($r->from) && ! empty($r->to)) {
                    $hours = [$r->from, $r->to];
                } elseif (($c->type ?? '') === 'hourly' || (($c->type ?? '') === 'big' && ! empty($c->timed))) {
                    $hours = [$c->from ?? '00:00', $c->to ?? '23:59'];
                }
                if ($hours) {
                    $marks[] = (string) $hours[0];
                    $marks[] = (string) $hours[1];
                }
                if ($hours && ! ($time >= $hours[0] && $time < $hours[1])) {
                    continue;
                }
                $rules[] = $r;
            }
        }

        if (! $rules && ! $state) {
            if (self::top()) {
                self::storeTop([]);
            }

            return self::wait($marks, $now);
        }

        // ---- wanted prices -------------------------------------------------------------------
        $want = [];
        if ($rules) {
            $all = false;
            $pids = [];
            $cids = [];
            $other = false;
            foreach ($rules as $r) {
                foreach ($r->ids as $id) {
                    if ($id === 'all') {
                        $all = true;
                    } elseif (is_string($id) && preg_match('/^p(\d+)$/', $id, $m)) {
                        $pids[(int) $m[1]] = true;
                    } elseif ($id === 'c0') {
                        $other = true;
                    } elseif (is_string($id) && preg_match('/^c(\d+)$/', $id, $m)) {
                        $cids[(int) $m[1]] = true;
                    }
                }
            }
            $known = null;
            if ($other) {
                $known = [];
                foreach (DB::table('categories')->pluck('infinati_category_id') as $k) {
                    $known[(int) $k] = true;
                }
            }
            $query = DB::table('products')->where('price', '>', 0);
            if (Schema::hasColumn('products', 'is_published')) {
                $query->where('is_published', 1);
            }
            if (! $all && ! $other) {
                $query->where(function ($w) use ($pids, $cids) {
                    $w->whereIn('id', array_keys($pids) ?: [0])->orWhereIn('category_id', array_keys($cids) ?: [0]);
                });
            }
            foreach ($query->get(['id', 'price', 'category_id']) as $p) {
                $pid = 'p' . (int) $p->id;
                $cat = 'c' . (int) $p->category_id;
                if ($known !== null && ! isset($known[(int) $p->category_id])) {
                    $cat = 'c0';
                }
                $base = (int) round(((float) $p->price) * 100);
                $best = null;
                $flags = 0;
                $slot = 0;
                $hero = 0;
                foreach ($rules as $r) {
                    if (! (in_array('all', $r->ids, true) || in_array($pid, $r->ids, true) || in_array($cat, $r->ids, true))
                        || in_array($pid, (array) ($r->exclude ?? []), true)) {
                        continue;
                    }
                    $net = self::net($base, self::rate($r, $pid));
                    if ($best === null || $net < $best) {
                        $best = $net;
                    }
                    $place = ((array) ($r->placements ?? []))[$pid] ?? null;
                    if (is_object($place)) {
                        $flags |= (! empty($place->home) ? 1 : 0) | (! empty($place->category) ? 2 : 0) | (! empty($place->slide) ? 4 : 0);
                        if (! empty($place->slide)) {
                            $slot = (int) ($place->slot ?? 1);
                        }
                        if (! empty($place->home)) {
                            $hero = max(1, (int) ($place->hero ?? 1));
                        }
                    }
                }
                // a free product is never put on sale by a promotion
                if ($best !== null && $best > 0 && $best < $base) {
                    $want[(int) $p->id] = [$best / 100, $base / 100, $flags, $slot, $hero];
                }
            }
        }

        // ---- compare with what is on the site ------------------------------------------------
        $ids = array_values(array_unique(array_merge(array_keys($want), array_map('intval', array_keys($state)))));
        $rows = [];
        foreach (array_chunk($ids, 1000) as $chunk) {
            foreach (DB::table('products')->whereIn('id', $chunk)->get(['id', 'is_hot_offer', 'hot_offer_price']) as $row) {
                $rows[(int) $row->id] = $row;
            }
        }
        $next = [];
        $set = [];
        $restore = [];
        foreach ($want as $id => [$price, $base, $flags, $slot, $hero]) {
            $row = $rows[$id] ?? null;
            if (! $row) {
                continue;
            }
            $hot = (int) $row->is_hot_offer;
            $cur = (float) $row->hot_offer_price;
            $old = $state[$id] ?? null;
            if ($old === null) {
                // the shop's own hot offer that is cheaper stays as it is
                if ($hot === 1 && $cur > 0 && $cur < $price) {
                    continue;
                }
                $old = [$hot, $row->hot_offer_price === null ? null : $cur, 0, 0, 0, 0];
            }
            if ($hot !== 1 || abs($cur - $price) > 0.004) {
                $set[number_format($price, 2, '.', '')][] = $id;
            }
            $next[$id] = [$old[0], $old[1], $price, $base, $flags, $slot, $hero];
        }
        foreach ($state as $id => $old) {
            $id = (int) $id;
            if (isset($next[$id])) {
                continue;
            }
            $row = $rows[$id] ?? null;
            // changed by hand in the meantime: left alone
            if ($row && (int) $row->is_hot_offer === 1 && abs((float) $row->hot_offer_price - (float) $old[2]) <= 0.004) {
                $restore[(int) $old[0] . '|' . ($old[1] === null ? 'null' : number_format((float) $old[1], 2, '.', ''))][] = $id;
            }
        }

        // remember first, then write: an interrupted run can always be undone
        self::store($next + array_intersect_key($state, array_flip(array_merge(...array_values($restore) ?: [[]]))));
        foreach ($set as $price => $list) {
            foreach (array_chunk($list, 500) as $chunk) {
                DB::table('products')->whereIn('id', $chunk)->update(['is_hot_offer' => 1, 'hot_offer_price' => (float) $price]);
            }
        }
        foreach ($restore as $key => $list) {
            [$hot, $price] = explode('|', $key);
            foreach (array_chunk($list, 500) as $chunk) {
                DB::table('products')->whereIn('id', $chunk)->update(['is_hot_offer' => (int) $hot, 'hot_offer_price' => $price === 'null' ? null : (float) $price]);
            }
        }
        self::store($next);
        self::storeTop($next);

        return self::wait($marks, $now);
    }

    /** Products with the biggest discount now, biggest first: [[id, price, base], ...] (home page slider). */
    public static function top(): array
    {
        $raw = @file_get_contents(storage_path(self::TOP));
        $data = $raw ? json_decode($raw, true) : null;

        return is_array($data) ? $data : [];
    }

    private static function storeTop(array $state): void
    {
        $rate = [];
        foreach ($state as $id => $row) {
            $base = (float) $row[3];
            if ($base > 0) {
                $rate[$id] = 1 - ((float) $row[2]) / $base;
            }
        }
        arsort($rate);
        $top = [];
        foreach (array_slice(array_keys($rate), 0, 600) as $id) {
            $top[] = [(int) $id, (float) $state[$id][2], (float) $state[$id][3]];
        }
        @file_put_contents(storage_path(self::TOP), json_encode($top));
    }

    /**
     * Seconds until the next check: at the next moment a promotion starts or ends today (or at
     * midnight), and at least every 15 minutes in case a product's own price has changed.
     * Nothing is recalculated in between; confirming, stopping or changing a promotion asks for
     * a check at once (invalidate()).
     */
    private static function wait(array $marks, Carbon $now): int
    {
        $at = $now->hour * 3600 + $now->minute * 60 + $now->second;
        $best = 900;
        foreach ($marks as $mark) {
            if (preg_match('/^(\d\d):(\d\d)$/', $mark, $m)) {
                $left = ((int) $m[1]) * 3600 + ((int) $m[2]) * 60 - $at;
                if ($left > 0 && $left < $best) {
                    $best = $left;
                }
            }
        }

        return max(5, $best + 1);
    }

    private static function store(array $state): void
    {
        $path = storage_path(self::STATE);
        $tmp = $path . '.tmp';
        if (@file_put_contents($tmp, json_encode($state)) !== false) {
            @rename($tmp, $path);
        }
    }

    /** The product's own rate inside the rule, or the rule itself (same as the planner page). */
    private static function rate(object $r, string $pid)
    {
        $rates = (array) ($r->itemRates ?? []);
        $own = $rates[$pid] ?? null;
        if (is_object($own) && ($own->unit ?? null) === 'price' && is_numeric($own->amount ?? null) && $own->amount >= 0) {
            return $own;
        }
        if ((is_int($own) || is_float($own)) && $own >= 0 && $own <= 100) {
            return (object) ['unit' => '%', 'amount' => $own];
        }

        return $r;
    }

    /** Price in tetri after the discount (same as the planner page). */
    private static function net(int $price, object $r): int
    {
        $amount = (float) ($r->amount ?? 0);
        $unit = $r->unit ?? '%';
        if ($unit === '%') {
            $net = (int) round($price * (100 - $amount) / 100);
        } elseif ($unit === '₾') {
            $net = $price - (int) round(100 * $amount);
        } else {
            $net = min($price, (int) round(100 * $amount));
        }

        return max(0, $net);
    }
}
