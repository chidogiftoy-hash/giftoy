<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('demand_catalog_reviews', function (Blueprint $table) {
            $table->char('term_hash', 64)->primary();
            $table->text('term');
            $table->json('product_ids');
            $table->unsignedBigInteger('reviewer_id');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('demand_catalog_reviews');
    }
};
