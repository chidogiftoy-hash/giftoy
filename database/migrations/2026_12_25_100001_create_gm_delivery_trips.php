<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * 2026-12-25 (Claude): მძღოლის გასვლა, როგორც ერთი საქმე: გასვლიდან საწყობში დაბრუნებამდე (მანქანის ჩაბარება).
 * ახალი ცხრილებია; არსებულ ცხრილებს არ ეხება. order_deliveries კვლავ ინახავს გასვლას და მიტანას თითო შეკვეთაზე.
 */
return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasTable('gm_delivery_trips')) {
            Schema::create('gm_delivery_trips', function (Blueprint $t) {
                $t->bigIncrements('id');
                $t->unsignedBigInteger('user_id');            // მძღოლი
                $t->unsignedBigInteger('returned_by');        // ვინ დააჭირა „დავბრუნდი“
                $t->unsignedInteger('stock_id')->default(0);  // გამგზავნი საწყობი
                $t->timestamp('departed_at')->nullable();
                $t->timestamp('returned_at')->nullable();
                $t->unsignedSmallInteger('orders')->default(0);
                $t->unsignedSmallInteger('delivered')->default(0);
                $t->text('photos')->nullable();               // json: მანქანის ფოტოები (არასავალდებულო)
                $t->boolean('auto')->default(false);          // ავტომატურად დახურული ძველი გასვლა
                $t->timestamps();
                $t->index(['user_id', 'returned_at']);
                $t->index('departed_at');
            });
        }
        if (!Schema::hasTable('gm_delivery_trip_orders')) {
            Schema::create('gm_delivery_trip_orders', function (Blueprint $t) {
                $t->bigIncrements('id');
                $t->unsignedBigInteger('trip_id');
                $t->unsignedBigInteger('user_id');
                $t->unsignedBigInteger('order_id');
                $t->timestamp('created_at')->nullable();
                $t->unique(['user_id', 'order_id']);
                $t->index('trip_id');
                $t->index('created_at');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_delivery_trip_orders');
        Schema::dropIfExists('gm_delivery_trips');
    }
};
