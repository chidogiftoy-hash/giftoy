<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
 public function up():void {
  Schema::create('career_states',function(Blueprint $t){$t->unsignedBigInteger('id')->primary();$t->longText('state');$t->unsignedBigInteger('revision')->default(0);$t->timestamps();});
  Schema::create('career_action_logs',function(Blueprint $t){$t->id();$t->foreignId('user_id')->nullable()->index();$t->string('action',80);$t->text('detail')->nullable();$t->timestamps();});
 }
 public function down():void {Schema::dropIfExists('career_action_logs');Schema::dropIfExists('career_states');}
};
