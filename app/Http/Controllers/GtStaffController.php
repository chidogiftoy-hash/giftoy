<?php

namespace App\Http\Controllers;

use App\Http\Middleware\GtStaffSession;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Panel presence for staff (see App\Http\Middleware\GtStaffSession and public/gt-admin.js).
 */
class GtStaffController extends Controller
{
    /** Heartbeat from an open panel page: marks the panel as on screen and says how long the login still lasts. */
    public function ping(Request $request)
    {
        $user = auth()->user();
        if (! $user || ! GtStaffSession::isStaff($user)) {
            return response()->json(['message' => 'unauthenticated'], 401);
        }
        $now = time();
        $loginAt = (int) $request->session()->get(GtStaffSession::KEY, $now);
        try {
            GtStaffSession::touch((int) $user->id, $loginAt, true);
        } catch (\Throwable $e) {
            report($e);
        }

        return response()->json([
            'ok' => true,
            'login_at' => $loginAt,
            // phone logins have no time limit (signed out only by a newer login of the same account elsewhere)
            // 2026-12-15: computer — signed out after 4 hours without any action; phone — no time limit
            'expires_in' => $request->session()->get(GtStaffSession::DEV) === 'm' ? 315360000 : max(0, (int) $request->session()->get(GtStaffSession::ACT, $now) + GtStaffSession::IDLE - $now),
            'limit' => GtStaffSession::IDLE,
            'idle' => true,
            'director' => $this->director($user),
            'promo' => $this->planner($user),
            'promo_plan' => GtPromoController::rightsOf($user)[0],
            'promo_confirm' => GtPromoController::rightsOf($user)[1],
            'promo_waiting' => $this->waiting($user),
        ])->header('Cache-Control', 'no-store');
    }

    /** Who is signed in and who has the panel open right now. Administrators only. */
    public function online()
    {
        $user = auth()->user();
        if (! $user || ! GtStaffSession::isStaff($user)) {
            return response()->json(['message' => 'unauthenticated'], 401);
        }
        if (! $this->director($user)) {
            return response()->json(['message' => 'forbidden'], 403);
        }
        $now = time();
        $people = [];
        try {
            $rows = GtStaffSession::all();
            $names = [];
            if ($rows) {
                foreach (DB::table('users')->whereIn('id', array_keys($rows))->get(['id', 'name', 'surname']) as $u) {
                    $names[(int) $u->id] = trim(trim((string) $u->name) . ' ' . trim((string) $u->surname));
                }
            }
            foreach ($rows as $id => $row) {
                $people[] = [
                    'id' => $id,
                    'name' => $names[$id] ?? ('#' . $id),
                    'active' => $row['p'] >= $now - GtStaffSession::ACTIVE,
                    'seen' => max($row['s'], $row['p']),
                    'login' => $row['l'],
                    'expires' => ! empty($row['m']) ? 0 : (int) ($row['a'] ?? $row['s']) + GtStaffSession::IDLE,   // 0 = ტელეფონი (დრო არ აქვს)
                ];
            }
            usort($people, fn ($a, $b) => [$b['active'], $b['seen']] <=> [$a['active'], $a['seen']]);
        } catch (\Throwable $e) {
            report($e);
        }

        return response()->json([
            'now' => $now,
            'limit' => GtStaffSession::IDLE,
            'active' => count(array_filter($people, fn ($p) => $p['active'])),
            'signed' => count($people),
            'people' => $people,
        ])->header('Cache-Control', 'no-store');
    }

    /** May open the promotion planner (see GtPromoController). */
    private function planner($user): bool
    {
        try {
            [$plan, $confirm] = GtPromoController::rightsOf($user);

            return $plan || $confirm;
        } catch (\Throwable $e) {
            return false;
        }
    }

    private function has($user, array $roles): bool
    {
        try {
            return method_exists($user, 'hasAnyRole') && (bool) $user->hasAnyRole($roles);
        } catch (\Throwable $e) {
            return false;
        }
    }

    /** Campaigns waiting for confirmation; shown on the panel button of whoever confirms. */
    private function waiting($user): int
    {
        try {
            if (! GtPromoController::rightsOf($user)[1]) {
                return 0;
            }
            $path = storage_path('app/gt-promo.json');
            $data = is_file($path) ? json_decode((string) file_get_contents($path)) : null;
            $n = 0;
            foreach ((is_object($data) && is_array($data->items ?? null)) ? $data->items : [] as $c) {
                $n += (int) (is_object($c) && ($c->phase ?? null) === 'pending');
            }

            return $n;
        } catch (\Throwable $e) {
            return 0;
        }
    }

    private function director($user): bool
    {
        try {
            return method_exists($user, 'hasRole') && $user->hasRole('ადმინისტრატორი');
        } catch (\Throwable $e) {
            return false;
        }
    }
}
