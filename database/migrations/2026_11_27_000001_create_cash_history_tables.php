<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // სალაროს ისტორია: თითო მოქმედება — თითო სტრიქონი (ადრე მთლიანად cash_ledgers-ის ერთ ჩანაწერში იწერებოდა).
        if (Schema::hasTable('cash_events') || Schema::hasTable('cash_shift_archive')) {
            return;   // პროგრამამ უკვე თავად შექმნა, ან ამ სახელით სხვა პროგრამის ცხრილია (მაშინ სალარო cash_engine_* ცხრილებს ქმნის)
        }
        Schema::create('cash_events', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->string('event_id', 120)->unique();
            $table->string('shift_id', 120)->nullable()->index();
            $table->string('day', 10)->default('')->index();     // თბილისის დროით, YYYY-MM-DD
            $table->string('at', 40)->default('');
            $table->longText('payload');
        });
        // დასრულებული ძველი სმენები: ledger-იდან გადმოდის აქ და საჭიროებისას იკითხება.
        Schema::create('cash_shift_archive', function (Blueprint $table) {
            $table->string('shift_id', 120)->primary();
            $table->string('branch_id', 120)->default('')->index();
            $table->string('employee_id', 120)->default('')->index();
            $table->string('day', 10)->default('')->index();
            $table->text('photo_ids')->nullable();
            $table->longText('payload');
        });
    }

    public function down(): void
    {
        // არაფერი იშლება: ამ სახელების ცხრილი საიტზე შეიძლება სხვა პროგრამისაც იყოს.
    }
};
