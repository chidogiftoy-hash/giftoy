<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/**
 * 2026-12-12: გადაზიდვის გაწერა და მიტანა.
 * გაწერისას ირჩევენ, ვის მიაქვს (გამგზავნი საწყობის ერთი ან რამდენიმე თანამშრომელი, ან „მძღოლის გარეშე").
 * „მიტანას" აჭერს მონიშნული მძღოლი ან ადმინი; „მძღოლის გარეშე" — გამგზავნი საწყობის ნებისმიერი თანამშრომელი.
 * ცხრილები: order_deliveries, order_delivery_drivers, order_delivery_photos.
 */
class GmDeliveryController extends Controller
{
    private function isAdmin($u): bool
    {
        return $u && $u->hasRole('ადმინისტრატორი');
    }

    private function transfer($id): Order
    {
        $o = Order::with(['stock', 'admin_stock'])->findOrFail((int) $id);
        abort_unless((int) $o->order_type === 3, 404);
        return $o;
    }

    /** ერთი შეკვეთის მიტანის მონაცემები სიისთვის (null — თუ არ გაწერილა ამ წესით). */
    public static function info(Order $o): ?array
    {
        $d = DB::table('order_deliveries')->where('order_id', $o->id)->first();
        if (!$d) return null;
        $ids = DB::table('order_delivery_drivers')->where('order_id', $o->id)->pluck('user_id')->all();
        $names = $ids ? User::whereIn('id', $ids)->get()->map(fn($u) => trim($u->name . ' ' . $u->surname))->all() : [];
        $u = currentUser();
        $wb = $d->written_by ? User::find($d->written_by) : null;
        $db = $d->delivered_by ? User::find($d->delivered_by) : null;
        $dep = $d->departed_at ?? null;
        $depBy = !empty($d->departed_by) ? User::find($d->departed_by) : null;
        $perm = self::perm($o, $d, $ids, $u);
        return [
            'id' => (int) $o->id,
            'd' => $names,
            'nd' => (bool) $d->no_driver,
            'w' => $d->written_at ? date('d.m H:i', strtotime($d->written_at)) : '',
            'wb' => $wb ? trim($wb->name . ' ' . $wb->surname) : '',
            'dep' => $dep ? date('d.m H:i', strtotime($dep)) : null,
            'depb' => $depBy ? trim($depBy->name . ' ' . $depBy->surname) : '',
            'xl' => self::excelLast((int) $o->id),
            'xlu' => route('admin.orders.export.order.detail.excel', $o->id),
            'at' => $d->delivered_at ? date('d.m H:i', strtotime($d->delivered_at)) : null,
            'ab' => $db ? trim($db->name . ' ' . $db->surname) : ($d->delivered_at ? 'თავისით: მიღება დაიწყო' : ''),
            // 2026-12-13: ჯერ „გასვლა“ (მძღოლი), მერე „მიტანა“
            'canDep' => !$dep && !$d->delivered_at && $perm,
            'can' => $dep && !$d->delivered_at && $perm,
        ];
    }

    /** ვის შეუძლია გასვლა/მიტანა: ადმინს, მონიშნულ მძღოლს; „მძღოლის გარეშე“ — გამგზავნი საწყობის თანამშრომელს */
    private static function perm(Order $o, $d, array $driverIds, $u): bool
    {
        if (!$u) return false;
        if (self::adminStatic($u)) return true;
        if (in_array((int) $u->id, array_map('intval', $driverIds), true)) return true;
        return (bool) $d->no_driver && (int) $u->stock_id === (int) $o->stock_id;
    }

    /** ბოლო ჩამოტვირთვა: „დდ.თთ სს:წწ · სახელი“ */
    private static function excelLast(int $orderId): ?string
    {
        if (!\Illuminate\Support\Facades\Schema::hasTable('order_excel_downloads')) return null;
        $r = DB::table('order_excel_downloads')->where('order_id', $orderId)->orderByDesc('id')->first();
        if (!$r) return null;
        $x = $r->user_id ? User::find($r->user_id) : null;
        return date('d.m H:i', strtotime($r->created_at)) . ($x ? ' · ' . trim($x->name . ' ' . $x->surname) : '');
    }

    /** ექსელის ჩამოტვირთვის ჩანაწერი (მხოლოდ გადაზიდვაზე) */
    public static function logExcel(Order $o): void
    {
        try {
            if ((int) $o->order_type !== 3 || !\Illuminate\Support\Facades\Schema::hasTable('order_excel_downloads')) return;
            DB::table('order_excel_downloads')->insert(['order_id' => $o->id, 'user_id' => optional(currentUser())->id, 'created_at' => now()]);
        } catch (\Throwable $e) {}
    }

    /**
     * მიღების თვლის შემდეგ (2026-12-13):
     * 1) პირველი დათვლისას მიტანა თავისით იხურება, თუ „მიტანა“ არ დადასტურებულა;
     * 2) როცა ყველა გაგზავნილ ხაზს (შეგროვებული, რაოდენობა > 0) თვლა აქვს — სტატუსი თავისით ხდება „დასრულებული“.
     */
    public static function afterReceive($orderId): void
    {
        try {
            $o = Order::find((int) $orderId);
            if (!$o || (int) $o->order_type !== 3) return;
            $base = DB::table('order_details')->where('order_id', $o->id)->where('status', 'active')->whereNotNull('finished_at')->where('quantity', '>', 0);
            if ((clone $base)->whereNotNull('user_finished_at')->count() < 1) return;
            if (\Illuminate\Support\Facades\Schema::hasTable('order_deliveries')) {
                $first = (clone $base)->min('user_finished_at');
                foreach (DB::table('order_deliveries')->where('order_id', $o->id)->whereNull('delivered_at')->get() as $d) {
                    DB::table('order_deliveries')->where('id', $d->id)->whereNull('delivered_at')
                        ->update(['delivered_at' => $first ?: now(), 'comment' => $d->comment ?: 'მიღება დაიწყო მიტანის დადასტურებამდე', 'updated_at' => now()]);
                }
            }
            if ((int) $o->status === 3 && (clone $base)->whereNull('user_finished_at')->count() === 0) {
                DB::transaction(function () use ($o) {
                    $n = Order::whereKey($o->id)->where('status', 3)->update(['status' => 4, 'updated_at' => now()]);
                    if ($n === 1) {
                        $o->order_logs()->create(['status' => 4, 'user_id' => optional(currentUser())->id, 'comment' => 'თავისით: ყველა გაგზავნილი ხაზი მიღებულია']);
                    }
                });
            }
        } catch (\Throwable $e) {}
    }

    private static function adminStatic($u): bool
    {
        return $u && $u->hasRole('ადმინისტრატორი');
    }

    /** მიტანის დეტალები: ვინ, როდის, ფოტოები (ბარათზე დაჭერით) */
    public function details($order)
    {
        $o = $this->transfer($order);
        $info = self::info($o);
        if (!$info) return response()->json(['ok' => false, 'msg' => 'მიტანის ჩანაწერი არ არის.'], 404);
        $d = DB::table('order_deliveries')->where('order_id', $o->id)->first();
        $photos = DB::table('order_delivery_photos')->where('order_id', $o->id)->orderBy('id')->pluck('path')
            ->map(fn($p) => asset('storage/' . $p))->values();
        return response()->json(['ok' => true, 'num' => $o->order_number, 'from' => optional($o->stock)->address, 'to' => optional($o->admin_stock)->address,
            'drivers' => $info['d'], 'nd' => $info['nd'], 'w' => $info['w'], 'wb' => $info['wb'], 'dep' => $info['dep'], 'depb' => $info['depb'], 'at' => $info['at'], 'ab' => $info['ab'],
            'comment' => $d->comment ?? '', 'photos' => $photos]);
    }

    /** გამგზავნი საწყობის თანამშრომლები */
    public function people($order)
    {
        $o = $this->transfer($order);
        $u = currentUser();
        abort_unless($this->isAdmin($u) || $u->hasRole('საწყობის თანამშრომელი'), 403);
        $list = User::where('stock_id', $o->stock_id)->orderBy('name')->get(['id', 'name', 'surname'])
            ->map(fn($x) => ['id' => (int) $x->id, 'name' => trim($x->name . ' ' . $x->surname)])->values();
        return response()->json(['ok' => true, 'order' => (int) $o->id, 'from' => optional($o->stock)->address, 'to' => optional($o->admin_stock)->address, 'people' => $list]);
    }

    /** გაწერა: ვის მიაქვს */
    public function write(Request $request)
    {
        $v = $request->validate([
            'order_id' => 'required|integer',
            'user_ids' => 'array|max:20',
            'user_ids.*' => 'integer',
            'no_driver' => 'nullable|boolean',
        ]);
        $o = $this->transfer($v['order_id']);
        $u = currentUser();
        abort_unless($this->isAdmin($u) || $u->hasRole('საწყობის თანამშრომელი'), 403);
        if ((int) $o->status !== 3) {
            return response()->json(['ok' => false, 'msg' => 'ჯერ შეკვეთა უნდა იყოს „გამზადებული“.'], 422);
        }
        $noDriver = $request->boolean('no_driver');
        $ids = array_values(array_unique(array_map('intval', $v['user_ids'] ?? [])));
        if ($noDriver) $ids = [];
        if (!$noDriver && !$ids) {
            return response()->json(['ok' => false, 'msg' => 'მონიშნე ვინ მიაქვს, ან „მძღოლის გარეშე".'], 422);
        }
        if ($ids && User::whereIn('id', $ids)->where('stock_id', $o->stock_id)->count() !== count($ids)) {
            return response()->json(['ok' => false, 'msg' => 'მძღოლი გამგზავნი საწყობის თანამშრომელი უნდა იყოს.'], 422);
        }
        return DB::transaction(function () use ($o, $u, $ids, $noDriver) {
            $o = Order::whereKey($o->id)->lockForUpdate()->first();
            if ((int) $o->is_completed === 1 || DB::table('order_deliveries')->where('order_id', $o->id)->exists()) {
                return response()->json(['ok' => false, 'msg' => 'შეკვეთა უკვე გაწერილია.'], 422);
            }
            $now = now();
            DB::table('order_deliveries')->insert(['order_id' => $o->id, 'written_by' => $u->id, 'written_at' => $now, 'no_driver' => $noDriver ? 1 : 0, 'created_at' => $now, 'updated_at' => $now]);
            foreach ($ids as $id) {
                DB::table('order_delivery_drivers')->insert(['order_id' => $o->id, 'user_id' => $id, 'created_at' => $now, 'updated_at' => $now]);
            }
            $o->update(['is_completed' => 1]);
            return response()->json(['ok' => true]);
        });
    }

    /** მიტანა და დაცლა */
    /**
     * 2026-12-16: „დასრულებულში გადატანა“ — მიღების ბოლოს. შეუძლია ადმინს და მიმღები ობიექტის თანამშრომელს.
     * პირობა: გადაზიდვაა, სტატუსი „გამზადებული“ (3) და ყველა გაგზავნილი ხაზი დათვლილია (ისეთივე წესი, რაც თავისით დასრულებას აქვს).
     */
    public function finish(Request $request)
    {
        $u = currentUser();
        $o = Order::findOrFail((int) $request->input('order_id'));
        if ((int) $o->order_type !== 3) {
            return response()->json(['ok' => false, 'message' => 'ეს შეკვეთა გადაზიდვა არ არის.'], 422);
        }
        if (!self::adminStatic($u) && (int) optional($u)->stock_id !== (int) $o->admin_stock_id) {
            return response()->json(['ok' => false, 'message' => 'ეს გადაზიდვა თქვენს ობიექტს არ ეკუთვნის.'], 403);
        }
        if ((int) $o->status === 4) {
            return response()->json(['ok' => true, 'already' => true]);
        }
        if ((int) $o->status !== 3) {
            return response()->json(['ok' => false, 'message' => 'შეკვეთა ჯერ „გამზადებული“ არ არის.'], 422);
        }
        $left = DB::table('order_details')->where('order_id', $o->id)->where('status', 'active')->where('quantity', '>', 0)
            ->whereNotNull('finished_at')->whereNull('user_finished_at')->count();
        if ($left > 0) {
            return response()->json(['ok' => false, 'message' => 'ჯერ დასათვლელია ' . $left . ' პროდუქტი.'], 422);
        }
        DB::transaction(function () use ($o, $u) {
            $n = Order::whereKey($o->id)->where('status', 3)->update(['status' => 4, 'updated_at' => now()]);
            if ($n === 1) {
                $o->order_logs()->create(['status' => 4, 'user_id' => optional($u)->id, 'comment' => 'მიღება დაასრულა თანამშრომელმა']);
            }
        });
        return response()->json(['ok' => true]);
    }

    public function done(Request $request)
    {
        $request->validate([
            'order_id' => 'required|integer',
            'photos' => 'required|array|min:1|max:5',
            'photos.*' => 'image|mimes:jpg,jpeg,png,webp|max:8192',
            'comment' => 'nullable|string|max:1000',
        ], ['photos.required' => 'ატვირთე მინიმუმ ერთი ფოტო.', 'photos.min' => 'ატვირთე მინიმუმ ერთი ფოტო.']);
        $o = $this->transfer($request->order_id);
        $info = self::info($o);
        if (!$info) return response()->json(['ok' => false, 'msg' => 'შეკვეთა ჯერ არ არის გაწერილი.'], 422);
        if ($info['at']) return response()->json(['ok' => false, 'msg' => 'მიტანა უკვე დადასტურებულია.'], 422);
        if (!$info['dep']) return response()->json(['ok' => false, 'msg' => 'ჯერ „გასვლა“ უნდა დადასტურდეს.'], 422);
        abort_unless($info['can'], 403);
        $u = currentUser();
        $paths = [];
        foreach ((array) $request->file('photos') as $f) {
            $paths[] = $f->store('order-deliveries/' . $o->id, 'public');
        }
        try {
            DB::transaction(function () use ($o, $u, $paths, $request) {
                $n = DB::table('order_deliveries')->where('order_id', $o->id)->whereNull('delivered_at')
                    ->update(['delivered_by' => $u->id, 'delivered_at' => now(), 'comment' => $request->input('comment'), 'updated_at' => now()]);
                if ($n !== 1) throw new \RuntimeException('already');
                foreach ($paths as $p) {
                    DB::table('order_delivery_photos')->insert(['order_id' => $o->id, 'path' => $p, 'created_at' => now(), 'updated_at' => now()]);
                }
            });
        } catch (\Throwable $e) {
            foreach ($paths as $p) Storage::disk('public')->delete($p);
            return response()->json(['ok' => false, 'msg' => 'მიტანა უკვე დადასტურებულია.'], 422);
        }
        return response()->json(['ok' => true]);
    }

    /** „გასვლა“: ამ მომხმარებლის გაწერილი, ჯერ გაუსვლელი შეკვეთები (მოსანიშნად) */
    public function mine(Request $request)
    {
        // 2026-12-13: სიაში ერთად ჩანს იმავე მძღოლის (მძღოლების) ყველა გაწერილი, ჯერ გაუსვლელი შეკვეთა —
        // ვინც არ უნდა ხსნიდეს (მძღოლი, ადმინი, საწყობი). „მძღოლის გარეშე" — იმავე საწყობის ასეთივე შეკვეთები.
        $u = currentUser();
        $one = (int) $request->query('order');
        $drv = $one ? DB::table('order_delivery_drivers')->where('order_id', $one)->pluck('user_id')->map(fn($x) => (int) $x)->all() : [(int) $u->id];
        if ($drv) {
            $ids = DB::table('order_delivery_drivers')->whereIn('user_id', $drv)->pluck('order_id')->map(fn($x) => (int) $x)->all();
        } else {
            $sid = (int) optional(Order::find($one))->stock_id;
            $ids = DB::table('order_deliveries as od')->join('orders as o', 'o.id', '=', 'od.order_id')->where('od.no_driver', 1)->where('o.stock_id', $sid)->pluck('od.order_id')->map(fn($x) => (int) $x)->all();
        }
        if ($one) $ids[] = $one;
        $rows = DB::table('order_deliveries')->whereIn('order_id', array_values(array_unique($ids)))->whereNull('departed_at')->whereNull('delivered_at')->pluck('order_id')->all();
        $out = [];
        // მხოლოდ მისატანი: მიღება დაწყებული ან დასრულებული შეკვეთა სიაში არ ჩანს
        $started = DB::table('order_details')->whereIn('order_id', $rows)->whereNotNull('user_finished_at')->distinct()->pluck('order_id')->map(fn($x) => (int) $x)->all();
        foreach (Order::with('admin_stock')->whereIn('id', $rows)->where('order_type', 3)->where('status', 3)->whereNotIn('id', $started ?: [0])->orderBy('id')->get() as $o) {
            $info = self::info($o);
            if (!$info || !$info['canDep']) continue;
            $lines = DB::table('order_details')->where('order_id', $o->id)->where('status', 'active')->whereNotNull('finished_at')->where('quantity', '>', 0)->count();
            $out[] = ['id' => (int) $o->id, 'num' => (string) $o->order_number, 'to' => (string) optional($o->admin_stock)->address, 'lines' => $lines];
        }
        return response()->json(['ok' => true, 'orders' => $out]);
    }

    /** „გასვლა“ — მონიშნული შეკვეთები გზაშია */
    public function depart(Request $request)
    {
        $v = $request->validate(['order_ids' => 'required|array|min:1|max:50', 'order_ids.*' => 'integer'], ['order_ids.required' => 'მონიშნე მინიმუმ ერთი შეკვეთა.']);
        $u = currentUser();
        $done = 0;
        foreach (array_unique(array_map('intval', $v['order_ids'])) as $id) {
            $o = Order::find($id);
            if (!$o || (int) $o->order_type !== 3) continue;
            $info = self::info($o);
            if (!$info || !$info['canDep']) continue;
            $done += DB::table('order_deliveries')->where('order_id', $id)->whereNull('departed_at')->whereNull('delivered_at')
                ->update(['departed_at' => now(), 'departed_by' => $u->id, 'updated_at' => now()]);
        }
        if (!$done) return response()->json(['ok' => false, 'msg' => 'ვერცერთი შეკვეთა ვერ გავიდა: უკვე გასულია ან უფლება არ გაქვთ.'], 422);
        return response()->json(['ok' => true, 'n' => $done]);
    }

    /** „გამზადებულის“ წინ: შეუგროვებელი ხაზები */
    public function left($order)
    {
        $o = $this->transfer($order);
        $rows = DB::table('order_details as d')->leftJoin('products as p', 'p.id', '=', 'd.product_id')
            ->where('d.order_id', $o->id)->where('d.status', 'active')->whereNull('d.finished_at')->where('d.quantity', '>', 0)
            ->orderBy('d.id')->limit(300)->get(['p.title', 'd.quantity']);
        return response()->json(['ok' => true, 'items' => $rows->map(fn($r) => ['t' => (string) $r->title, 'q' => (int) $r->quantity])->values()]);
    }

    /** შეკვეთის ისტორია: ვინ, რა, როდის — ფოტოებით */
    public function history($order)
    {
        $o = Order::findOrFail((int) $order);
        $u = currentUser();
        abort_unless($this->isAdmin($u) || ($u->stock_id && in_array((int) $u->stock_id, [(int) $o->stock_id, (int) $o->admin_stock_id], true)), 403);
        $cache = [];
        $nm = function ($id) use (&$cache) { if (!$id) return ''; if (!array_key_exists($id, $cache)) { $x = User::find($id); $cache[$id] = $x ? trim($x->name . ' ' . $x->surname) : ''; } return $cache[$id]; };
        $st = [1 => 'გაუქმებული', 2 => 'მზადდება', 3 => 'გამზადებული', 4 => 'დასრულებული'];
        $ev = [];
        $add = function ($at, $t, $by = '', $extra = []) use (&$ev) { if ($at) $ev[] = ['at' => (string) $at, 't' => $t, 'by' => $by] + $extra; };
        $add($o->created_at, 'შექმნა', $nm($o->user_id));
        foreach (DB::table('order_logs')->where('order_id', $o->id)->orderBy('id')->get() as $l) {
            $add($l->created_at, 'სტატუსი: ' . ($st[(int) $l->status] ?? $l->status), $nm($l->user_id), $l->comment ? ['note' => (string) $l->comment] : []);
        }
        $d = DB::table('order_deliveries')->where('order_id', $o->id)->first();
        if ($d) {
            $drv = DB::table('order_delivery_drivers')->where('order_id', $o->id)->pluck('user_id')->map($nm)->filter()->implode(', ');
            $add($d->written_at, 'გაწერა · ' . ($d->no_driver ? 'მძღოლის გარეშე' : 'მძღოლი: ' . $drv), $nm($d->written_by));
            $add($d->departed_at ?? null, 'გასვლა', $nm($d->departed_by ?? null));
            $ph = DB::table('order_delivery_photos')->where('order_id', $o->id)->orderBy('id')->pluck('path')->map(fn($p) => asset('storage/' . $p))->values()->all();
            $add($d->delivered_at, 'მიტანა', $d->delivered_by ? $nm($d->delivered_by) : '', ['note' => (string) ($d->comment ?? ''), 'ph' => $ph]);
        }
        if (\Illuminate\Support\Facades\Schema::hasTable('order_excel_downloads')) {
            foreach (DB::table('order_excel_downloads')->where('order_id', $o->id)->orderBy('id')->get() as $x) $add($x->created_at, 'ექსელი ჩამოიტვირთა', $nm($x->user_id));
        }
        $add(DB::table('order_details')->where('order_id', $o->id)->whereNotNull('user_finished_at')->min('user_finished_at'), 'მიღება დაიწყო');
        foreach (DB::table('order_discrepancies as x')->leftJoin('products as p', 'p.id', '=', 'x.product_id')->where('x.order_id', $o->id)->orderBy('x.id')
                     ->get(['x.id', 'x.created_at', 'x.reported_by', 'x.expected_quantity', 'x.actual_quantity', 'p.title']) as $x) {
            $ph = DB::table('order_discrepancy_photos')->where('order_discrepancy_id', $x->id)->pluck('path')->map(fn($p) => asset('storage/' . $p))->values()->all();
            $add($x->created_at, 'უზუსტობა · ' . $x->title . ' · გაიგზავნა ' . (int) $x->expected_quantity . ', ფაქტობრივად ' . (int) $x->actual_quantity, $nm($x->reported_by), ['ph' => $ph]);
        }
        $unsent = DB::table('order_details')->where('order_id', $o->id)->where('status', 'active')->whereNull('finished_at')->where('quantity', '>', 0)->count();
        if ($unsent) {
            foreach ($ev as &$e0) { if ($e0['t'] === 'სტატუსი: გამზადებული') { $e0['note'] = trim(($e0['note'] ?? '') . ' ' . $unsent . ' ხაზი არ გაიგზავნა'); break; } }
            unset($e0);
        }
        usort($ev, fn($a, $b) => strcmp($a['at'], $b['at']));
        foreach ($ev as &$e) { $e['at'] = date('d.m H:i', strtotime($e['at'])); }
        unset($e);
        $xl = in_array((int) $o->status, [3, 4], true) ? route('admin.orders.export.order.detail.excel', $o->id) : null;
        return response()->json(['ok' => true, 'num' => (string) $o->order_number, 'status' => $st[(int) $o->status] ?? '', 'events' => $ev, 'xl' => $xl]);
    }
}
