<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
 * 2026-12-14: შიდა ჩატის AI ასისტენტი.
 *  gm_ai_library — პასუხები: ივსება თავად ჩატის მიმოწერიდან და მფლობელი ადასტურებს (ან თავად წერს) (წესები, „გვაქვს?“, ფასი, გაცვლა/შეცვლა/გასწორება…).
 *                  status: active (გამოიყენება) | pending (ჩატიდან ნასწავლი, მფლობელის დადასტურებას ელის) | off.
 *  gm_ai_usage   — ყოველი მიმართვა AI-სთან: მოდელი, ტოკენები, ხარჯი (აშშ დოლარი).
 * შემოთავაზება თავად gm_chat_messages-შია (author_kind=ai, status=suggested → used | dismissed).
 */
return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('gm_ai_library')) {
            Schema::create('gm_ai_library', function (Blueprint $t) {
                $t->id();
                $t->string('kind', 12)->default('rule');            // rule | product | price | exchange | other
                $t->string('title', 190);
                $t->text('question')->nullable();                    // როგორ კითხულობენ (ყოველი ხაზი ცალკე ფორმულირება)
                $t->text('answer');
                $t->string('tags', 500)->nullable();
                $t->string('status', 10)->default('active');         // active | pending | off
                $t->unsignedInteger('uses')->default(0);
                $t->timestamp('last_used_at')->nullable();
                $t->string('origin', 10)->default('manual');         // manual | chat (მიმოწერიდან თავად) | edit (შესწორებული შემოთავაზება)
                $t->string('unit', 40)->nullable();                  // რომელი ფილიალის ჩატიდან ისწავლა
                $t->unsignedBigInteger('source_question_id')->nullable(); // კითხვა ჩატში
                $t->unsignedBigInteger('source_message_id')->nullable();  // პასუხი ჩატში
                $t->unsignedBigInteger('conflict_with')->nullable();  // ეწინააღმდეგება ამ ჩანაწერს — მფლობელს ეკითხება, რომელია სწორი
                $t->unsignedInteger('seen')->default(1);             // რამდენჯერ შეხვდა ჩატში იგივე კითხვა-პასუხი
                $t->unsignedBigInteger('created_by')->nullable();
                $t->unsignedBigInteger('updated_by')->nullable();
                $t->timestamps();
                $t->index(['status', 'kind']);
                $t->index('source_question_id');
            });
        }
        if (!Schema::hasTable('gm_ai_usage')) {
            Schema::create('gm_ai_usage', function (Blueprint $t) {
                $t->id();
                $t->unsignedBigInteger('message_id')->nullable();    // რომელ კითხვაზე
                $t->string('purpose', 20)->default('suggest');       // suggest | test | compare
                $t->string('model', 60);
                $t->unsignedInteger('input_tokens')->default(0);
                $t->unsignedInteger('output_tokens')->default(0);
                $t->decimal('cost_usd', 10, 6)->default(0);
                $t->unsignedInteger('ms')->default(0);
                $t->boolean('ok')->default(true);
                $t->string('error', 300)->nullable();
                $t->timestamp('created_at')->nullable();
                $t->index('created_at');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_ai_usage');
        Schema::dropIfExists('gm_ai_library');
    }
};
