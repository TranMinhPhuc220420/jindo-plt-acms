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
        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->enum('type', [
                'syllabus',           // Giáo trình
                'teaching_schedule',  // Lịch giảng dạy
                'lesson_plan',        // Giáo án
                'examination_paper'   // Đề thi
            ])->comment('Document type');
            $table->string('file_path');
            $table->string('file_name')->comment('Original file name');
            $table->string('mime_type', 100)->nullable();
            $table->unsignedBigInteger('file_size')->nullable()->comment('File size in bytes');
            $table->text('description')->nullable();

            // 6-Axis Metadata Foreign Keys
            $table->foreignId('subject_id')->constrained('subjects')->onDelete('cascade');
            $table->foreignId('class_id')->constrained('classes')->onDelete('cascade');
            $table->foreignId('context_id')->constrained('academic_contexts')->onDelete('cascade');
            $table->foreignId('teacher_id')->constrained('users')->onDelete('cascade');

            $table->timestamps();
            $table->softDeletes();

            // Indexes for common queries
            $table->index('type');
            $table->index('subject_id');
            $table->index('class_id');
            $table->index('context_id');
            $table->index('teacher_id');
            $table->index(['subject_id', 'class_id', 'context_id'], 'idx_document_metadata');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('documents');
    }
};
