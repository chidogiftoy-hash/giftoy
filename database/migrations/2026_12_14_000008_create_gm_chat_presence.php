<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// 2026-12-14: ვინ არის ახლა მაღაზიაში (დასწრების „მოსვლა/წასვლა“-დან) — ჩატში სახელის გვერდით „აქტიურია“.
return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('gm_chat_presence')) {
            return;
        }
        Schema::create('gm_chat_presence', function (Blueprint $t) {
            $t->id();
            $t->unsignedBigInteger('user_id');
            $t->string('unit', 20);
            $t->date('day');
            $t->dateTime('in_at');
            $t->dateTime('out_at')->nullable();
            $t->unsignedBigInteger('message_id')->nullable();
            $t->timestamps();
            $t->unique(['user_id', 'day']);
            $t->index(['unit', 'day']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_chat_presence');
    }
};
