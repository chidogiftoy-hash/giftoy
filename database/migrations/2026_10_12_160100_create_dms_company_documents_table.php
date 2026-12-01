<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('dms_company_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('dms_companies')->restrictOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('file_path', 500);
            $table->string('original_filename');
            $table->string('file_type', 20);
            $table->unsignedBigInteger('file_size')->default(0);
            $table->date('expires_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->index(['company_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dms_company_documents');
    }
};
