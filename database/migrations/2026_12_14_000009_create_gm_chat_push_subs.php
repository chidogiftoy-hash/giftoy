<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// 2026-12-14: Web Push — რომელ მოწყობილობაზე ვის აქვს ჩართული ჩატის შეტყობინებები.
return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('gm_chat_push_subs')) {
            return;
        }
        Schema::create('gm_chat_push_subs', function (Blueprint $t) {
            $t->id();
            $t->unsignedBigInteger('user_id')->index();
            $t->char('endpoint_hash', 40)->unique();
            $t->text('endpoint');
            $t->string('p256dh', 120);
            $t->string('auth', 60);
            $t->string('ua', 160)->nullable();
            $t->unsignedSmallInteger('fails')->default(0);
            $t->dateTime('last_ok_at')->nullable();
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_chat_push_subs');
    }
};
