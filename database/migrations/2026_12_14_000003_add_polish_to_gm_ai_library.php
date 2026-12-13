<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
 * 2026-12-14: ჩატიდან ნასწავლი პასუხი ხშირად შეცდომებითაა დაწერილი. AI ასწორებს (ორთოგრაფია, გრამატიკა, აზრი უცვლელი)
 * და მფლობელს ორივეს აჩვენებს: გასწორებულს და ორიგინალს.
 *  raw_answer — ჩატში დაწერილი ორიგინალი; polished — AI-მ უკვე გადახედა; ai_note — AI-ის შენიშვნა (მაგ. „ერთჯერადი ჩანს“).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('gm_ai_library', function (Blueprint $t) {
            if (!Schema::hasColumn('gm_ai_library', 'raw_answer')) {
                $t->text('raw_answer')->nullable();
            }
            if (!Schema::hasColumn('gm_ai_library', 'polished')) {
                $t->boolean('polished')->default(false);
            }
            if (!Schema::hasColumn('gm_ai_library', 'ai_note')) {
                $t->string('ai_note', 120)->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('gm_ai_library', function (Blueprint $t) {
            $t->dropColumn(['raw_answer', 'polished', 'ai_note']);
        });
    }
};
