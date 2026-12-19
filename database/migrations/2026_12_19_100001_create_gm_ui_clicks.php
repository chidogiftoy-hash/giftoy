<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// 2026-12-19 (Claude): ღილაკების სტატისტიკა — ვინ, რომელ ღილაკს, როდის აჭერს (ადმინისტრაცია და თანამშრომლები)
return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasTable('gm_ui_clicks')) {
            Schema::create('gm_ui_clicks', function (Blueprint $t) {
                $t->bigIncrements('id');
                $t->unsignedBigInteger('user_id');
                $t->string('role', 40)->default('');
                $t->string('area', 10)->default('page');   // home | menu | top | page | search
                $t->string('ukey', 150);
                $t->string('label', 120)->default('');
                $t->string('view', 60)->default('');
                $t->unsignedTinyInteger('res')->default(0); // 0 ნახა · 1 გამოიყენა · 2 შესაძლო შეცდომით (3 წამში დაბრუნდა)
                $t->dateTime('at');
                $t->index(['ukey', 'at']);
                $t->index('at');
                $t->index('user_id');
            });
        }
        if (!Schema::hasTable('gm_ui_items')) {
            Schema::create('gm_ui_items', function (Blueprint $t) {
                $t->bigIncrements('id');
                $t->string('ukey', 150)->unique();
                $t->string('area', 10)->default('page');
                $t->string('label', 120)->default('');
                $t->dateTime('first_seen')->nullable();
                $t->dateTime('last_seen')->nullable();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_ui_clicks');
        Schema::dropIfExists('gm_ui_items');
    }
};
