<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// 2026-12-13: გადაზიდვის გზა — „გასვლა" (ვინ და როდის გავიდა) და ექსელის ჩამოტვირთვის ჩანაწერი. არსებულ მონაცემებს არ ცვლის.
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('order_deliveries') && !Schema::hasColumn('order_deliveries', 'departed_at')) {
            Schema::table('order_deliveries', function (Blueprint $t) {
                $t->unsignedBigInteger('departed_by')->nullable()->after('no_driver');
                $t->timestamp('departed_at')->nullable()->after('departed_by');
            });
        }
        if (!Schema::hasTable('order_excel_downloads')) {
            Schema::create('order_excel_downloads', function (Blueprint $t) {
                $t->id();
                $t->unsignedBigInteger('order_id')->index();
                $t->unsignedBigInteger('user_id')->nullable();
                $t->timestamp('created_at')->nullable();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('order_excel_downloads');
        if (Schema::hasTable('order_deliveries') && Schema::hasColumn('order_deliveries', 'departed_at')) {
            Schema::table('order_deliveries', function (Blueprint $t) {
                $t->dropColumn(['departed_by', 'departed_at']);
            });
        }
    }
};
