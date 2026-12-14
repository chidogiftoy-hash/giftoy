<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * ჩატის სწავლა გაგზავნების დათვლით (2026-12-14):
 *  same_count — რამდენჯერ გაიგზავნა ეს პასუხი უცვლელად (ხელით დაწერილი პირველი პასუხიც ითვლება);
 *  auto_count — რამდენჯერ გააგზავნა ჩატმა თვითონ; auto_off — მფლობელმა თვითონ გაგზავნა გამორთო.
 */
return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasTable('gm_ai_library') || Schema::hasColumn('gm_ai_library', 'same_count')) {
            return;
        }
        Schema::table('gm_ai_library', function (Blueprint $t) {
            $t->unsignedInteger('same_count')->default(0);
            $t->unsignedInteger('auto_count')->default(0);
            $t->boolean('auto_off')->default(false);
        });
    }

    public function down(): void
    {
        if (Schema::hasTable('gm_ai_library') && Schema::hasColumn('gm_ai_library', 'same_count')) {
            Schema::table('gm_ai_library', function (Blueprint $t) {
                $t->dropColumn(['same_count', 'auto_count', 'auto_off']);
            });
        }
    }
};
