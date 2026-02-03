<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('academic_contexts', function (Blueprint $table) {
            $table->id();
            $table->string('year', 9)->comment('Academic year, e.g., 2025-2026');
            $table->enum('semester', ['1', '2', '3'])->comment('Semester number');
            $table->enum('level', ['Associate', 'Bachelor'])->comment('Education level');
            $table->timestamps();

            // Unique constraint to prevent duplicate contexts
            $table->unique(['year', 'semester', 'level'], 'unique_academic_context');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('academic_contexts');
    }
};
