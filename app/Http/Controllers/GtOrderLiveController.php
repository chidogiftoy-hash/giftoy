<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Order collecting page (/admin/orders/edit/{id}), 2026-12-10, read-only:
 * a small signature of the order's lines, so several employees working on one order see each other's
 * changes without reloading the page, and the lines changed by someone else since a moment (for a short notice).
 */
class GtOrderLiveController extends Controller
{
    public function sig(Request $request, int $id)
    {
        $no = ['Cache-Control' => 'no-store'];
        $u = $request->user();
        if (! $u || ! $u->is_admin) {
            return response()->json(['ok' => false], 403, $no);
        }
        $rows = DB::table('order_details')->where('order_id', $id)
            ->orderBy('id')
            ->get(['id', 'product_id', 'status', 'quantity', 'new_quantity', 'finished_at', 'user_finished_at', 'admin_id', 'user_id', 'updated_at']);
        $sig = md5(json_encode($rows));
        $out = ['ok' => true, 'sig' => $sig, 'now' => time(), 'changed' => []];
        $since = (int) $request->query('since', 0);
        if ($since > 0) {
            $from = date('Y-m-d H:i:s', $since);
            $ch = $rows->filter(fn ($r) => $r->updated_at && $r->updated_at > $from
                && (int) ($r->admin_id ?? 0) !== (int) $u->id && (int) ($r->user_id ?? 0) !== (int) $u->id)->take(5);
            if ($ch->count()) {
                $titles = DB::table('products')->whereIn('id', $ch->pluck('product_id')->all())->pluck('title', 'id');
                $uids = $ch->map(fn ($r) => (int) ($r->admin_id ?: $r->user_id))->filter()->unique()->values()->all();
                $names = $uids ? DB::table('users')->whereIn('id', $uids)->pluck('name', 'id') : collect();
                foreach ($ch as $r) {
                    $by = (int) ($r->admin_id ?: $r->user_id);
                    $out['changed'][] = ['title' => (string) ($titles[$r->product_id] ?? ''), 'by' => (string) ($names[$by] ?? ''),
                        'done' => (bool) $r->finished_at, 'removed' => $r->status !== 'active'];
                }
            }
        }

        return response()->json($out, 200, $no);
    }
}
