<?php

namespace App\Console;

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Console\Kernel as ConsoleKernel;

class Kernel extends ConsoleKernel
{
    /**
     * Define the application's command schedule.
     */
    protected function schedule(Schedule $schedule): void
    {
        // 2026-12-10: missing Infinati discount cards of new customers (see App\Console\Commands\GtInfinatiCards)
        // 2026-12-25 (cg248): ყოველ წუთს, 55 წამი უყურებს ახალ რეგისტრაციებს (ადრე საათში ერთხელ იყო და ბარათი 1 საათამდე იგვიანებდა)
        $schedule->command('gt:infinati-cards --watch=55')->everyMinute()->withoutOverlapping(5);
        // HR: ავტომატური მოსვლა-წასვლა გრაფიკით (თანამშრომლის ბარათში მონიშნულებზე)
        $schedule->exec(config('hr.node_binary'), [base_path('hr-engine/auto-att.mjs'), config('hr.data_dir') . '/bucket'])->everyTwoMinutes();
        // HR: ცარიელი პირადი ნომერი საიტის პროფილიდან (არსებულს არ ცვლის)
        $schedule->call(fn () => \App\Services\Hr\HrPidFill::run())->hourly()->name('hr-pid-fill')->withoutOverlapping();
        // სესიების ღამის გაწმენდა (2026-12-19): იშლება მხოლოდ ვადაგასული (SESSION_LIFETIME-ზე ძველი) სესიები
        $schedule->call(function () { try { app('session')->getHandler()->gc((int) config('session.lifetime') * 60); } catch (\Throwable $e) {} })->dailyAt('04:20')->name('gm-session-gc')->withoutOverlapping();
        // ღილაკების სტატისტიკა: 90 დღეზე ძველი დაწვრილებითი ჩანაწერები იშლება (2026-12-19)
        $schedule->call(fn () => \Illuminate\Support\Facades\DB::table('gm_ui_clicks')->where('at', '<', now()->subDays(90))->delete())->dailyAt('04:10')->name('gm-ui-prune')->withoutOverlapping();
        // $schedule->command('inspire')->hourly();
    }

    /**
     * Register the commands for the application.
     */
    protected function commands(): void
    {
        $this->load(__DIR__.'/Commands');

        require base_path('routes/console.php');
    }
}
