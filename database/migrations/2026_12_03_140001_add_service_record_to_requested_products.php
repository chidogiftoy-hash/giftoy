<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('requested_products', function (Blueprint $table) {
            $table->json('service_record')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('requested_products', function (Blueprint $table) {
            $table->dropColumn('service_record');
        });
    }
};
