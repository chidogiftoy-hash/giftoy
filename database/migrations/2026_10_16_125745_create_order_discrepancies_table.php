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
        Schema::create('order_discrepancies', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->index();
            $table->foreignId('order_detail_id')->index();

            $table->unsignedBigInteger('product_id')->index();

            $table->unsignedBigInteger('sender_stock_id')->nullable();
            $table->unsignedBigInteger('receiver_stock_id')->nullable();

            $table->unsignedBigInteger('sender_user_id')->nullable();
            $table->unsignedBigInteger('receiver_user_id')->nullable();

            $table->unsignedBigInteger('reported_by')->index();

            $table->integer('expected_quantity');
            $table->integer('actual_quantity');

            $table->unsignedInteger('attempt_count')->default(0);

            $table->text('comment')->nullable();

            $table->enum('status', [
                'pending',
                'resolved',
                'rejected'
            ])->default('pending');

            $table->timestamp('resolved_at')->nullable();

            $table->timestamps();

            $table->index(['order_detail_id', 'reported_by', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('order_discrepancies');
    }
};
