<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('order_discrepancy_photos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_discrepancy_id')
                ->constrained('order_discrepancies')
                ->cascadeOnDelete();

            $table->string('path');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('order_discrepancy_photos');
    }
};
