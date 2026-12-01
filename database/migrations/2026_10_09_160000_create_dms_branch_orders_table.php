<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('dms_branch_orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('branch_id')->unique()->constrained('stocks')->cascadeOnDelete();
            $table->unsignedInteger('sort_order')->default(0);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dms_branch_orders');
    }
};
