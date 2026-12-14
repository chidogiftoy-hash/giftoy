<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** ჩატიდან ჩაწერილი მოთხოვნადი პროდუქტი (2026-12-14): შეტყობინება ↔ requested_products ჩანაწერი */
return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasTable('gm_chat_messages') || Schema::hasColumn('gm_chat_messages', 'demand_id')) {
            return;
        }
        Schema::table('gm_chat_messages', function (Blueprint $t) {
            $t->unsignedBigInteger('demand_id')->nullable()->index();
        });
    }

    public function down(): void
    {
        if (Schema::hasTable('gm_chat_messages') && Schema::hasColumn('gm_chat_messages', 'demand_id')) {
            Schema::table('gm_chat_messages', function (Blueprint $t) {
                $t->dropIndex(['demand_id']);
                $t->dropColumn('demand_id');
            });
        }
    }
};
