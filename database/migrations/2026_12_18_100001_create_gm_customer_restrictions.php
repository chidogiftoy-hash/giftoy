<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('gm_customer_restrictions')) {
            Schema::create('gm_customer_restrictions', function (Blueprint $t) {
                $t->id();
                $t->unsignedBigInteger('user_id')->index();
                $t->string('type', 16);            // warning | temporary | full
                $t->string('scope', 16)->nullable(); // order | review | login
                $t->string('reason_code', 8);
                $t->text('internal_note');
                $t->unsignedBigInteger('created_by')->nullable();
                $t->timestamp('ends_at')->nullable();
                $t->timestamp('acknowledged_at')->nullable();
                $t->timestamp('lifted_at')->nullable();
                $t->unsignedBigInteger('lifted_by')->nullable();
                $t->string('lift_reason', 500)->nullable();
                $t->timestamps();
            });
        }
        if (!Schema::hasTable('gm_customer_appeals')) {
            Schema::create('gm_customer_appeals', function (Blueprint $t) {
                $t->id();
                $t->unsignedBigInteger('restriction_id')->index();
                $t->unsignedBigInteger('user_id')->index();
                $t->text('text');
                $t->string('phone', 40)->nullable();
                $t->string('status', 16)->default('pending'); // pending | accepted | rejected
                $t->unsignedBigInteger('decided_by')->nullable();
                $t->string('decision_note', 1000)->nullable();
                $t->timestamp('decided_at')->nullable();
                $t->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_customer_appeals');
        Schema::dropIfExists('gm_customer_restrictions');
    }
};
