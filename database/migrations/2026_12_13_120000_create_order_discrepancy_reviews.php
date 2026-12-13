<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// 2026-12-13: უზუსტობები შეკვეთებად — ვინ ნახა, ვინ ჩამოტვირთა ექსელი, ვინ დაასრულა და როდის. არსებულ მონაცემებს არ ცვლის.
return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('order_discrepancy_reviews')) {
            Schema::create('order_discrepancy_reviews', function (Blueprint $t) {
                $t->id();
                $t->unsignedBigInteger('order_id')->index();
                $t->unsignedBigInteger('user_id')->nullable();
                $t->string('action', 16); // view | xlm (მინუსების ექსელი) | xlp (პლუსების ექსელი) | finish
                $t->unsignedInteger('lines')->default(0);
                $t->timestamp('created_at')->nullable();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('order_discrepancy_reviews');
    }
};
