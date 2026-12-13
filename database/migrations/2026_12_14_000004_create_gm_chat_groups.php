<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
 * 2026-12-14: შიდა ჩატი — დახურული ჯგუფები (ჩატს მხოლოდ წევრები ხედავენ, ადმინიც მხოლოდ თუ წევრია).
 * ჯგუფის ჩატის კოდი gm_chat_messages.unit-ში: "g{id}". ყველა თანამშრომლის საერთო არხი: "all" (ცხრილი არ სჭირდება).
 */
return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('gm_chat_groups')) {
            Schema::create('gm_chat_groups', function (Blueprint $t) {
                $t->id();
                $t->string('name', 80);
                $t->unsignedBigInteger('created_by')->nullable();
                $t->timestamp('archived_at')->nullable();
                $t->timestamps();
            });
        }
        if (!Schema::hasTable('gm_chat_group_members')) {
            Schema::create('gm_chat_group_members', function (Blueprint $t) {
                $t->unsignedBigInteger('group_id');
                $t->unsignedBigInteger('user_id');
                $t->unsignedBigInteger('added_by')->nullable();
                $t->timestamp('created_at')->nullable();
                $t->primary(['group_id', 'user_id']);
                $t->index('user_id');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_chat_group_members');
        Schema::dropIfExists('gm_chat_groups');
    }
};
