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
        $mine = $u && in_array((int) $u->id, array_map('intval', $ids), true);
        $sameStock = $u && (int) $u->stock_id === (int) $o->stock_id;
        $wb = $d->written_by ? User::find($d->written_by) : null;
        $db = $d->delivered_by ? User::find($d->delivered_by) : null;
        return [
            'id' => (int) $o->id,
            'd' => $names,
            'nd' => (bool) $d->no_driver,
            'w' => $d->written_at ? date('d.m H:i', strtotime($d->written_at)) : '',
            'wb' => $wb ? trim($wb->name . ' ' . $wb->surname) : '',
            'at' => $d->delivered_at ? date('d.m H:i', strtotime($d->delivered_at)) : null,
            'ab' => $db ? trim($db->name . ' ' . $db->surname) : '',
            'can' => !$d->delivered_at && $u && (self::adminStatic($u) || $mine || ($d->no_driver && $sameStock)),
        ];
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
            'drivers' => $info['d'], 'nd' => $info['nd'], 'w' => $info['w'], 'wb' => $info['wb'], 'at' => $info['at'], 'ab' => $info['ab'],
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
}
