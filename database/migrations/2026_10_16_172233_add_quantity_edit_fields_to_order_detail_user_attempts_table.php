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
        Schema::table('order_detail_user_attempts', function (Blueprint $table) {
            $table->string('action_type', 30)
                ->default('attempt')
                ->index();

            $table->integer('old_quantity')->nullable();

            $table->unsignedBigInteger('order_discrepancy_id')
                ->nullable()
                ->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('order_detail_user_attempts', function (Blueprint $table) {
            //
        });
    }
};
