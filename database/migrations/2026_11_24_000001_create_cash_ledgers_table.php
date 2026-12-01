<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // ერთი ჩანაწერი (id=1): სალაროს მთლიანი ledger JSON და ცვლილების ვერსია.
        // ვერსია იცავს ერთდროული ჩაწერებისგან (optimistic concurrency).
        Schema::create('cash_ledgers', function (Blueprint $table) {
            $table->unsignedTinyInteger('id')->primary();
            $table->unsignedBigInteger('revision')->default(0);
            $table->longText('ledger')->nullable();
            $table->timestamp('updated_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cash_ledgers');
    }
};
