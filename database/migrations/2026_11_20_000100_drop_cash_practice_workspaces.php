<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

/**
 * საცდელი რეჟიმი წაიშალა. თუ წინა ვერსიის მიგრაცია უკვე გაშვებული გაქვს,
 * ეს შლის მის ცხრილს; თუ არა — არაფერს აკეთებს.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::dropIfExists('cash_practice_workspaces');
    }

    public function down(): void
    {
    }
};
