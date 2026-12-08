<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('order_pickups', function (Blueprint $table) {
            $table->unsignedBigInteger('order_id')->primary();
            $table->char('code_hash', 64)->nullable()->unique();
            $table->unsignedBigInteger('issued_stock_id');
            $table->unsignedBigInteger('released_by')->nullable();
            $table->timestamp('released_at')->nullable();
        });
    }
    public function down(): void { Schema::dropIfExists('order_pickups'); }
};
