<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('requested_products', function (Blueprint $table) {
            $table->unsignedBigInteger('product_id')
                ->nullable()
                ->after('stock_id');

            $table->index('product_id');
        });
    }

    public function down(): void
    {
        Schema::table('requested_products', function (Blueprint $table) {
            $table->dropIndex(['product_id']);
            $table->dropColumn('product_id');
        });
    }
};