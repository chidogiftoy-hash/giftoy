<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// 2026-12-12: გადაზიდვის გაწერა (ვის მიაქვს) და მიტანა. ახალი ცხრილები — არსებულს არ ეხება.
return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('order_deliveries')) {
            Schema::create('order_deliveries', function (Blueprint $t) {
                $t->id();
                $t->unsignedBigInteger('order_id')->unique();
                $t->unsignedBigInteger('written_by')->nullable();
                $t->timestamp('written_at')->nullable();
                $t->boolean('no_driver')->default(false);
                $t->unsignedBigInteger('delivered_by')->nullable();
                $t->timestamp('delivered_at')->nullable();
                $t->text('comment')->nullable();
                $t->timestamps();
            });
        }
        if (!Schema::hasTable('order_delivery_drivers')) {
            Schema::create('order_delivery_drivers', function (Blueprint $t) {
                $t->id();
                $t->unsignedBigInteger('order_id')->index();
                $t->unsignedBigInteger('user_id')->index();
                $t->timestamps();
            });
        }
        if (!Schema::hasTable('order_delivery_photos')) {
            Schema::create('order_delivery_photos', function (Blueprint $t) {
                $t->id();
                $t->unsignedBigInteger('order_id')->index();
                $t->string('path');
                $t->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('order_delivery_photos');
        Schema::dropIfExists('order_delivery_drivers');
        Schema::dropIfExists('order_deliveries');
    }
};
