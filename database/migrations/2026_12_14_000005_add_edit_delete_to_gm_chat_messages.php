<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
 * 2026-12-13: შეტყობინების შესწორება და წაშლა.
 *  edited_at  — როდის შესწორდა (ჩატში ჩანს „შესწორებული“);
 *  orig_body  — ტექსტი პირველ შესწორებამდე (ისტორიისთვის, ეკრანზე არ ჩანს);
 *  deleted_at / deleted_by — როდის და ვინ წაშალა. წაშლა „რბილია“: status = 'deleted', ტექსტი და ფოტოები ბაზაში რჩება,
 *  ჩატში კი მის ადგილას ჩანს „შეტყობინება წაიშალა“.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('gm_chat_messages', function (Blueprint $t) {
            if (!Schema::hasColumn('gm_chat_messages', 'edited_at')) {
                $t->timestamp('edited_at')->nullable();
            }
            if (!Schema::hasColumn('gm_chat_messages', 'orig_body')) {
                $t->text('orig_body')->nullable();
            }
            if (!Schema::hasColumn('gm_chat_messages', 'deleted_at')) {
                $t->timestamp('deleted_at')->nullable();
            }
            if (!Schema::hasColumn('gm_chat_messages', 'deleted_by')) {
                $t->unsignedBigInteger('deleted_by')->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('gm_chat_messages', function (Blueprint $t) {
            $t->dropColumn(['edited_at', 'orig_body', 'deleted_at', 'deleted_by']);
        });
    }
};
