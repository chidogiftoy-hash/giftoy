<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // ინვოისის გამგზავნი (თქვენი კომპანიები / ფირმები)
        Schema::create('invoice_senders', function (Blueprint $t) {
            $t->id();
            $t->string('name');                               // კომპანიის დასახელება
            $t->string('identification_code', 32)->nullable(); // საიდენტიფიკაციო კოდი
            $t->string('legal_address')->nullable();
            $t->string('actual_address')->nullable();
            $t->string('phone', 64)->nullable();
            $t->string('email')->nullable();
            $t->string('website')->nullable();
            $t->string('director')->nullable();              // ხელმომწერი პირი
            $t->json('bank_accounts')->nullable();           // [{bank, swift, iban, currency}]
            $t->boolean('vat_payer')->default(true);         // დღგ-ს გადამხდელი
            $t->string('invoice_prefix', 16)->default('INV'); // ნომრის პრეფიქსი: INV-2026-0001
            $t->string('logo_path')->nullable();
            $t->string('stamp_path')->nullable();            // ბეჭედი / ხელმოწერა
            $t->text('footer_note')->nullable();             // ინვოისის ქვედა ტექსტი
            $t->boolean('is_default')->default(false);
            $t->timestamps();
            $t->softDeletes();
        });

        // ინვოისის მიმღები კომპანიები (კლიენტები)
        Schema::create('invoice_recipients', function (Blueprint $t) {
            $t->id();
            $t->string('name');
            $t->string('identification_code', 32)->nullable();
            $t->string('legal_address')->nullable();
            $t->string('actual_address')->nullable();
            $t->string('contact_person')->nullable();
            $t->string('phone', 64)->nullable();
            $t->string('email')->nullable();
            $t->text('note')->nullable();
            $t->timestamps();
            $t->softDeletes();
            $t->index('name');
            $t->index('identification_code');
        });

        Schema::create('invoices', function (Blueprint $t) {
            $t->id();
            $t->string('number', 64)->unique();
            $t->foreignId('sender_id')->constrained('invoice_senders');
            $t->foreignId('recipient_id')->constrained('invoice_recipients');
            $t->unsignedSmallInteger('year');
            $t->unsignedInteger('sequence');
            $t->date('issue_date');
            $t->date('due_date')->nullable();
            $t->string('currency', 3)->default('GEL');
            $t->decimal('vat_rate', 5, 2)->default(0);
            $t->boolean('prices_include_vat')->default(true);
            $t->string('status', 16)->default('draft');     // draft | issued | paid | cancelled
            $t->decimal('subtotal', 14, 2)->default(0);      // დღგ-ს გარეშე
            $t->decimal('vat_amount', 14, 2)->default(0);
            $t->decimal('total', 14, 2)->default(0);         // გადასახდელი
            $t->text('notes')->nullable();
            // გამოწერის მომენტის მონაცემები — კომპანიის შემდგომი რედაქტირება ძველ ინვოისს არ ცვლის
            $t->json('sender_snapshot')->nullable();
            $t->json('recipient_snapshot')->nullable();
            $t->timestamp('paid_at')->nullable();
            $t->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamps();
            $t->softDeletes();
            $t->unique(['sender_id', 'year', 'sequence']);
            $t->index(['status', 'issue_date']);
        });

        Schema::create('invoice_items', function (Blueprint $t) {
            $t->id();
            $t->foreignId('invoice_id')->constrained('invoices')->cascadeOnDelete();
            $t->unsignedSmallInteger('position')->default(0);
            $t->string('description', 500);
            $t->string('unit', 32)->nullable();
            $t->decimal('quantity', 14, 3);
            $t->decimal('unit_price', 14, 2);
            $t->decimal('line_total', 14, 2);
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('invoice_items');
        Schema::dropIfExists('invoices');
        Schema::dropIfExists('invoice_recipients');
        Schema::dropIfExists('invoice_senders');
    }
};
