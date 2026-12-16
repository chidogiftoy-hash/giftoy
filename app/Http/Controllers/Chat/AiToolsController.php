<?php

namespace App\Http\Controllers\Chat;

use App\Http\Controllers\Controller;
use App\Services\Ai\GmAi;
use App\Services\Chat\ChatAccess;
use App\Services\Hr\HrDirectory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * 2026-12-16: ჩატის AI ხელსაწყოები — 🎤 ხმოვანი → ტექსტი, ✨ ტექსტის გამართვა, ადმინის „AI მართვა“.
 * არცერთი მათგანი თავისით არ აგზავნის შეტყობინებას — ტექსტი ბრუნდება ველში, თანამშრომელი თვითონ აგზავნის.
 */
class AiToolsController extends Controller
{
    private function access(Request $request): ChatAccess
    {
        $a = ChatAccess::for($request->user());
        abort_unless($a, 403, 'ჩატზე წვდომა არ გაქვს.');
        return $a;
    }

    /** ჩატის ჩატვირთვისას: რომელი ღილაკები გამოჩნდეს */
    public static function boot(?\App\Models\User $u): array
    {
        return [
            'voice' => GmAi::allowed('voice', $u),
            'polish' => GmAi::allowed('polish', $u),
            'max' => (int) GmAi::settings()['voice_max_sec'],
        ];
    }

    public function transcribe(Request $request)
    {
        $this->access($request);
        $u = $request->user();
        abort_unless(GmAi::allowed('voice', $u), 403, GmAi::overBudget() ? 'AI-ს ლიმიტი ამოიწურა — დაწერე ტექსტით.' : 'ხმოვანი ჯერ ჩართული არ არის.');
        $request->validate(['audio' => 'required|file|max:12000', 'sec' => 'required|numeric|min:0.3|max:900']);
        $max = (int) GmAi::settings()['voice_max_sec'];
        abort_if((float) $request->input('sec') > $max + 2, 422, 'ჩანაწერი მაქსიმუმ ' . $max . ' წამია.');
        $f = $request->file('audio');
        $ext = strtolower($f->getClientOriginalExtension() ?: 'webm');
        if (!in_array($ext, ['webm', 'ogg', 'mp4', 'm4a', 'mp3', 'wav', 'mpeg', 'mpga', 'flac', 'aac'], true)) {
            $ext = 'webm';
        }
        try {
            $raw = GmAi::transcribe($u, $f->getRealPath(), 'voice.' . ($ext === 'aac' ? 'm4a' : $ext), (float) $request->input('sec'));
        } catch (\RuntimeException $e) {
            return response()->json(['error' => $e->getMessage()], 502);
        }
        if ($raw === '') {
            return response()->json(['error' => 'ხმა ვერ გაირჩა — სცადე თავიდან, უფრო ახლოს.'], 422);
        }
        $text = $raw;
        if (GmAi::allowed('polish', $u)) {
            try {
                $text = GmAi::polish($u, $raw, 'fix', 'voice_fix');
            } catch (\RuntimeException $e) {
                $text = $raw;   // გამართვა ვერ მოხერხდა — ვაბრუნებთ ნედლ ტექსტს
            }
        }
        return response()->json(['raw' => $raw, 'text' => $text]);
    }

    public function polish(Request $request)
    {
        $this->access($request);
        $u = $request->user();
        abort_unless(GmAi::allowed('polish', $u), 403, GmAi::overBudget() ? 'AI-ს ლიმიტი ამოიწურა.' : 'ტექსტის გამართვა ჯერ ჩართული არ არის.');
        $v = $request->validate(['text' => 'required|string|max:4000', 'mode' => 'required|in:fix,short,clear,formal,para']);
        try {
            return response()->json(['text' => GmAi::polish($u, $v['text'], $v['mode'])]);
        } catch (\RuntimeException $e) {
            return response()->json(['error' => $e->getMessage()], 502);
        }
    }

    // ---------------- ადმინი: „AI მართვა“ ----------------

    private function admin(Request $request): void
    {
        abort_unless(HrDirectory::roleOf($request->user()) === 'admin', 403, 'მხოლოდ ადმინისტრატორისთვის.');
    }

    public function adminPage(Request $request)
    {
        $this->admin($request);
        if ($request->isMethod('POST')) {
            $in = $request->all();
            $ch = [];
            foreach (GmAi::FEATURES as $f) {
                $ch[$f] = !empty($in[$f]);
            }
            $ch['test_mode'] = !empty($in['test_mode']);
            \App\Services\Chat\AiAssistant::setEnabled(!empty($in['chat_suggest']));
            foreach (['day_usd' => [0, 1000], 'month_usd' => [0, 20000]] as $k => [$lo, $hi]) {
                $ch[$k] = max($lo, min($hi, (float) ($in[$k] ?? 0)));
            }
            foreach (['voice_max_sec' => [10, 600], 'keep_days' => [1, 3650]] as $k => [$lo, $hi]) {
                $ch[$k] = max($lo, min($hi, (int) ($in[$k] ?? 0)));
            }
            foreach (['text_model', 'stt_model'] as $k) {
                $m = trim((string) ($in[$k] ?? ''));
                if (preg_match('/^[a-z0-9.\-]{3,40}$/', $m)) {
                    $ch[$k] = $m;
                }
            }
            if (in_array($in['provider'] ?? '', ['openai', 'mock'], true)) {
                $ch['provider'] = $in['provider'];
            }
            $ch['test_users'] = array_values(array_unique(array_filter(array_map('intval', (array) ($in['test_users'] ?? [])))));
            GmAi::save($ch);
            return redirect('/chat/ai-admin')->with('ok', 'შენახულია.');
        }
        GmAi::ensureTable();
        $tz = 'Asia/Tbilisi';
        $day = now($tz)->startOfDay()->utc();
        $mon = now($tz)->startOfMonth()->utc();
        $q = fn ($from) => DB::table('gm_ai_ledger')->where('created_at', '>=', $from);
        $stats = [
            'day' => (float) $q($day)->sum('cost_usd'),
            'month' => (float) $q($mon)->sum('cost_usd'),
            'requests' => (int) $q($mon)->count(),
            'failed' => (int) $q($mon)->where('ok', false)->count(),
            'tokens' => (int) $q($mon)->sum(DB::raw('in_tokens + out_tokens')),
            'minutes' => round((int) $q($mon)->sum('audio_ms') / 60000, 1),
        ];
        $daysGone = max(1, now($tz)->day);
        $stats['forecast'] = $stats['month'] / $daysGone * now($tz)->daysInMonth;
        $byFeature = $q($mon)->groupBy('feature')->selectRaw('feature, count(*) n, sum(cost_usd) c')->get();
        $byUser = $q($mon)->whereNotNull('user_id')->groupBy('user_id')->selectRaw('user_id, count(*) n, sum(cost_usd) c, sum(audio_ms) ms')->orderByDesc('c')->limit(30)->get();
        $dir = HrDirectory::cached();
        $people = [];
        $branches = [];
        foreach ($dir['branches'] as $b) {
            $branches[$b['id']] = $b['name'];
        }
        foreach ($dir['employees'] as $e) {
            $people[(int) substr($e['id'], 1)] = ['name' => trim($e['firstName'] . ' ' . $e['lastName']), 'role' => $e['role'], 'unit' => $branches[$e['unitId']] ?? ''];
        }
        $byBranch = [];
        foreach ($byUser as $r) {
            $b = $people[(int) $r->user_id]['unit'] ?? '—';
            $byBranch[$b] = ($byBranch[$b] ?? 0) + (float) $r->c;
        }
        arsort($byBranch);
        return response()->view('chat.ai-admin', [
            's' => GmAi::settings(),
            'hasKey' => GmAi::key() !== '' || \App\Services\Chat\AiAssistant::anthropicKey() !== '',
            'canKey' => \App\Services\Chat\AiAssistant::canTeach($request->user()),
            'chatSuggest' => \App\Services\Chat\AiAssistant::enabled(),
            'libPending' => \Illuminate\Support\Facades\Schema::hasTable('gm_ai_library') ? (int) DB::table('gm_ai_library')->where('status', 'pending')->count() : 0,
            'stats' => $stats,
            'byFeature' => $byFeature,
            'byUser' => $byUser,
            'byBranch' => $byBranch,
            'people' => $people,
        ])->header('Cache-Control', 'no-store');
    }
}
