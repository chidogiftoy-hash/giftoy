<?php

namespace App\Services\Hr;

use Illuminate\Support\Facades\DB;
use Symfony\Component\Process\Process;

/**
 * HR: ცარიელ „პირად ნომერს“ საიტის პროფილიდან (users.personal_num) ავსებს — მხოლოდ 11 ციფრს.
 * არსებულ ნომერს არ ცვლის. ეშვება საათში ერთხელ (Kernel) — ახალ თანამშრომელსაც თავისით შეევსება.
 */
class HrPidFill
{
    public static function run(): string
    {
        $bucket = rtrim((string) config('hr.data_dir'), '/') . '/bucket';
        $all = json_decode((string) @file_get_contents($bucket . '/simulation/assigned-workspace-v1.json.obj'), true);
        $ids = [];
        foreach ((array) ($all['data']['employees'] ?? []) as $e) {
            if (is_array($e) && trim((string) ($e['pid'] ?? '')) === '' && preg_match('/^u(\d+)$/', (string) ($e['id'] ?? ''), $m)) {
                $ids[] = (int) $m[1];
            }
        }
        if (!$ids) {
            return 'filled=0';
        }
        $map = [];
        foreach (DB::table('users')->whereIn('id', $ids)->pluck('personal_num', 'id') as $id => $pid) {
            $pid = trim((string) $pid);
            if (preg_match('/^\d{11}$/', $pid)) {
                $map['u' . $id] = $pid;
            }
        }
        if (!$map) {
            return 'filled=0';
        }
        $p = new Process([(string) config('hr.node_binary'), base_path('hr-engine/pid-fill.mjs'), $bucket]);
        $p->setInput(json_encode($map));
        $p->setTimeout(60);
        $p->run();
        return trim($p->getOutput()) . ($p->isSuccessful() ? '' : ' exit=' . $p->getExitCode());
    }
}
