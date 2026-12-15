<?php

namespace App\Http\Controllers\V7;

use App\Http\Controllers\Controller;
use App\Http\Middleware\GtV7Theme;
use Illuminate\Http\Request;

/**
 * 2026-12-15: ახალი დიზაინის (V7.1) სერვერული ნაწილი — ყველაფერი ერთ ადგილას.
 * switch(): დიზაინის რეჟიმის ნახვა და შეცვლა (ძველი / გუნდისთვის / ყველასთვის). მხოლოდ ადმინისტრატორი ან დირექტორი.
 */
class V7Controller extends Controller
{
    private function boss($user): bool
    {
        try {
            return $user && \App\Services\Hr\HrDirectory::roleOf($user) === 'admin';
        } catch (\Throwable $e) {
            return false;
        }
    }

    public function switch(Request $request)
    {
        $user = $request->user();
        abort_unless($this->boss($user), 403);
        if ($request->isMethod('POST')) {
            $mode = (string) $request->input('mode');
            abort_unless(in_array($mode, ['off', 'staff', 'all'], true), 422);
            $file = storage_path(GtV7Theme::FILE);
            $old = json_decode((string) @file_get_contents($file), true) ?: [];
            $log = array_slice(array_merge($old['log'] ?? [], [['at' => now()->toIso8601String(), 'by' => (int) $user->id, 'from' => $old['mode'] ?? 'off', 'to' => $mode]]), -50);
            file_put_contents($file, json_encode(['mode' => $mode, 'log' => $log], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX);
            return redirect('/gt/v7')->with('ok', 1);
        }
        return response()->view('gt.v7-switch', ['mode' => GtV7Theme::mode()])->header('Cache-Control', 'no-store');
    }
}
