<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('dms_category_completions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('branch_id')->constrained('stocks')->cascadeOnDelete();
            $table->foreignId('category_id')->constrained('document_categories')->cascadeOnDelete();
            $table->boolean('is_complete')->default(false);
            $table->foreignId('completed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('completed_at')->nullable();
            $table->timestamp('updated_at')->nullable();
            $table->unique(['branch_id', 'category_id'], 'dms_branch_category_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dms_category_completions');
    }
};
