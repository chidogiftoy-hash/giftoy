<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
 public function up(): void { Schema::create('documents', function(Blueprint $t){
  $t->id();$t->foreignId('branch_id')->constrained('stocks')->restrictOnDelete();$t->foreignId('category_id')->constrained('document_categories')->restrictOnDelete();
  $t->foreignId('employee_id')->nullable()->constrained('users')->nullOnDelete();$t->string('title');$t->text('description')->nullable();
  $t->string('file_path',500);$t->string('original_filename');$t->string('file_type',50);$t->unsignedBigInteger('file_size')->default(0);
  $t->date('expires_at')->nullable()->index();$t->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();$t->timestamps();
 }); }
 public function down(): void { Schema::dropIfExists('documents'); }
};
