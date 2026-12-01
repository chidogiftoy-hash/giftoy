<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * სალაროს ახალი ვერსია: ისტორიის ჩანაწერს ემატება
 *   source  — ვინ შეიყვანა (employee | manager),
 *   status  — ჩანაწერის სტატუსის ცვლილება {from, to},
 *   linked / cancelled — დაკავშირებული სმენა / გაუქმებული ოპერაცია.
 * ყველაფერი ერთ JSON ველში (extra). ძველი ჩანაწერები უცვლელია.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('cash_events', 'extra')) {
            Schema::table('cash_events', function (Blueprint $t) {
                $t->longText('extra')->nullable()->after('comment');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('cash_events', 'extra')) {
            Schema::table('cash_events', function (Blueprint $t) {
                $t->dropColumn('extra');
            });
        }
    }
};
