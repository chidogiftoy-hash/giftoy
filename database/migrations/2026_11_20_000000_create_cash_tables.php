<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * სალაროს ცხრილები.
 * შენიშვნა: დოკუმენტები ინახება longText-ში და არა json ტიპში —
 * MySQL-ის json ტიპი ცვლის გასაღებების რიგს, რაც განხილვის ხელმოწერას (reviewSignature) არღვევს.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cash_branches', function (Blueprint $t) {
            $t->string('id', 64)->primary();
            $t->string('name', 160);
            $t->string('request_id', 100)->nullable()->unique();
            $t->timestamps();
        });

        Schema::create('cash_employees', function (Blueprint $t) {
            $t->string('id', 64)->primary();
            $t->unsignedBigInteger('user_id')->nullable()->unique();   // ონლაინ მაღაზიის users.id
            $t->string('name', 100);
            $t->string('email')->nullable();
            $t->string('phone', 20)->nullable();
            $t->string('branch_id', 64)->nullable()->index();
            $t->string('requested_branch_id', 64)->nullable();
            $t->string('role', 20)->default('employee');        // employee | manager | reviewer
            $t->string('status', 20)->default('pending');       // active | suspended | pending
            $t->unsignedInteger('access_version')->default(1);
            $t->timestamps();
        });

        Schema::create('cash_shifts', function (Blueprint $t) {
            $t->string('id', 64)->primary();
            $t->string('employee_id', 64)->index();
            $t->string('branch_id', 64)->index();
            $t->dateTime('opened_at', 3)->index();               // UTC
            $t->dateTime('closed_at', 3)->nullable();
            $t->unsignedInteger('version')->default(1);
            $t->string('open_request_id', 100)->nullable();
            $t->longText('data');                                // სრული სმენის დოკუმენტი (JSON)
            $t->timestamps();
            $t->unique(['employee_id', 'open_request_id']);
        });

        // განხილვები (case:*), მოთხოვნები (approval:*), თვეები (period:*), ხურდა (float:*), ასლები (backup:*)
        Schema::create('cash_records', function (Blueprint $t) {
            $t->string('id', 120)->primary();
            $t->string('kind', 30)->index();
            $t->string('branch_id', 64)->nullable()->index();
            $t->string('shift_id', 64)->nullable()->index();
            $t->string('state', 30)->nullable();
            $t->unsignedInteger('version')->default(1);
            $t->longText('data');
            $t->timestamps();
        });

        // ცვლილებების ისტორია — მხოლოდ ემატება, არ იცვლება
        Schema::create('cash_events', function (Blueprint $t) {
            $t->id();
            $t->uuid('uid')->unique();
            $t->string('shift_id', 64)->nullable()->index();
            $t->dateTime('at', 3)->index();
            $t->string('actor_id', 64)->nullable();
            $t->string('actor_name', 160)->nullable();
            $t->string('action', 255);
            $t->longText('before')->nullable();
            $t->longText('after')->nullable();
            $t->text('comment')->nullable();
        });

        // ფოტოების ინდექსი (თვითონ ფაილები storage/app/private/cash-ში ან სხვა disk-ზე)
        Schema::create('cash_files', function (Blueprint $t) {
            $t->string('id', 80)->primary();
            $t->string('shift_id', 64)->nullable()->index();
            $t->string('damaged_item_id', 64)->nullable()->index();
            $t->string('employee_id', 64)->nullable();
            $t->string('path');
            $t->string('mime', 40);
            $t->unsignedInteger('size');
            $t->timestamps();
        });

        Schema::create('cash_damaged_items', function (Blueprint $t) {
            $t->string('id', 64)->primary();
            $t->string('employee_id', 64)->index();
            $t->string('branch_id', 64)->index();
            $t->string('status', 20)->index();
            $t->unsignedInteger('version')->default(1);
            $t->longText('data');
            $t->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['cash_damaged_items', 'cash_files', 'cash_events', 'cash_records', 'cash_shifts', 'cash_employees', 'cash_branches'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
