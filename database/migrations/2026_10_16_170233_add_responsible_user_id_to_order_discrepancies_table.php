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
        Schema::table('order_discrepancies', function (Blueprint $table) {
            $table->unsignedBigInteger('responsible_user_id')
                ->nullable()
                ->after('receiver_user_id')
                ->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('order_discrepancies', function (Blueprint $table) {
            $table->dropColumn('responsible_user_id');
        });
    }
};
