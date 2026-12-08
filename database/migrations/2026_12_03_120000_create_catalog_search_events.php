<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('catalog_search_events', function(Blueprint $table) {
            $table->uuid('intent')->primary();
            $table->string('term',80)->index();
            $table->timestamp('created_at')->index();
        });
    }
    public function down(): void
    {
        Schema::dropIfExists('catalog_search_events');
    }
};
