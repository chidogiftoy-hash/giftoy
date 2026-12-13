<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
 * 2026-12-14: შიდა ჩატი ცალკე სერვისად (HR-ის ძრავის გარეშე).
 * ერთ ცხრილშია ყველა შეტყობინება: თანამშრომლის, ადმინის და AI-ის (author_kind, status, on_behalf_id, source_ref).
 * ფოტოები ფაილებადაა (storage/app/gm-chat), ცხრილში მხოლოდ გზაა. ძველი hr_chat_messages ხელუხლებელი რჩება (ასლად).
 */
return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('gm_chat_messages')) {
            Schema::create('gm_chat_messages', function (Blueprint $t) {
                $t->id();
                $t->string('unit', 40);                                  // "s{stocks.id}" — ფილიალის ჩატი
                $t->unsignedBigInteger('author_id')->nullable();         // users.id (AI-ისთვის null)
                $t->string('author_kind', 8)->default('human');          // human | ai | system
                $t->string('author_role', 12)->nullable();               // admin | manager | employee (წერის მომენტში)
                $t->unsignedBigInteger('on_behalf_id')->nullable();      // AI: ვისი სახელით (users.id)
                $t->text('body')->nullable();
                $t->string('status', 12)->default('sent');               // sent | suggested | handed | deleted
                $t->unsignedBigInteger('reply_to')->nullable();
                $t->json('source_ref')->nullable();                      // AI: ბიბლიოთეკის ჩანაწერები / წესი
                $t->json('ai_meta')->nullable();                         // AI: მოდელი, ხარჯი, სანდოობა
                $t->unsignedBigInteger('handled_by')->nullable();        // ვინ გააგზავნა/შეასწორა შემოთავაზება
                $t->string('legacy_id', 80)->nullable()->unique();       // ძველი ჩატიდან გადმოტანილი
                $t->string('client_key', 40)->nullable();                // ორჯერ გაგზავნისგან დაცვა
                $t->timestamps();
                $t->index(['unit', 'id']);
                $t->index(['status', 'unit']);
                $t->index(['author_id', 'client_key']);
            });
        }
        if (!Schema::hasTable('gm_chat_photos')) {
            Schema::create('gm_chat_photos', function (Blueprint $t) {
                $t->id();
                $t->unsignedBigInteger('message_id')->index();
                $t->string('path', 190);                                 // storage/app/gm-chat/... (დიდი)
                $t->string('thumb', 190)->nullable();                    // პატარა ასლი
                $t->string('mime', 40)->default('image/jpeg');
                $t->unsignedInteger('width')->nullable();
                $t->unsignedInteger('height')->nullable();
                $t->unsignedInteger('bytes')->default(0);
                $t->unsignedTinyInteger('pos')->default(0);
                $t->timestamp('created_at')->nullable();
            });
        }
        if (!Schema::hasTable('gm_chat_reactions')) {
            Schema::create('gm_chat_reactions', function (Blueprint $t) {
                $t->unsignedBigInteger('message_id');
                $t->unsignedBigInteger('user_id');
                $t->string('value', 4);                                  // ok | no
                $t->timestamp('created_at')->nullable();
                $t->primary(['message_id', 'user_id']);
            });
        }
        if (!Schema::hasTable('gm_chat_reads')) {
            Schema::create('gm_chat_reads', function (Blueprint $t) {
                $t->unsignedBigInteger('user_id');
                $t->string('unit', 40);
                $t->unsignedBigInteger('last_id')->default(0);
                $t->timestamp('updated_at')->nullable();
                $t->primary(['user_id', 'unit']);
                $t->index(['unit', 'last_id']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_chat_reads');
        Schema::dropIfExists('gm_chat_reactions');
        Schema::dropIfExists('gm_chat_photos');
        Schema::dropIfExists('gm_chat_messages');
    }
};
