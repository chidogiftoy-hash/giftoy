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
        Schema::create('order_detail_user_attempts', function (Blueprint $table) {
            $table->id();
            
            $table->foreignId('order_detail_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained();

            $table->integer('expected_quantity');
            $table->integer('entered_quantity');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('order_detail_user_attempts');
    }
};
