<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Storage;

class Document extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * Document types (matching the 4 types from project requirements).
     */
    public const TYPE_SYLLABUS = 'syllabus';
    public const TYPE_TEACHING_SCHEDULE = 'teaching_schedule';
    public const TYPE_LESSON_PLAN = 'lesson_plan';
    public const TYPE_EXAMINATION_PAPER = 'examination_paper';

    /**
     * Available document types.
     */
    public const TYPES = [
        self::TYPE_SYLLABUS => 'Giáo trình',
        self::TYPE_TEACHING_SCHEDULE => 'Lịch giảng dạy',
        self::TYPE_LESSON_PLAN => 'Giáo án',
        self::TYPE_EXAMINATION_PAPER => 'Đề thi',
    ];

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'title',
        'type',
        'file_path',
        'file_name',
        'mime_type',
        'file_size',
        'description',
        'subject_id',
        'class_id',
        'context_id',
        'teacher_id',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'file_size' => 'integer',
        'type' => 'string',
    ];

    /**
     * The accessors to append to the model's array form.
     *
     * @var array<int, string>
     */
    protected $appends = [
        'file_url',
        'type_label',
    ];

    /**
     * Get the public URL for the document file.
     */
    public function getFileUrlAttribute(): ?string
    {
        if (!$this->file_path) {
            return null;
        }
        return Storage::disk('public')->url($this->file_path);
    }

    /**
     * Get the Vietnamese label for the document type.
     */
    public function getTypeLabelAttribute(): string
    {
        return self::TYPES[$this->type] ?? $this->type;
    }

    /**
     * Get the human-readable file size.
     */
    public function getFileSizeFormattedAttribute(): string
    {
        $bytes = $this->file_size ?? 0;
        $units = ['B', 'KB', 'MB', 'GB'];
        $i = 0;

        while ($bytes >= 1024 && $i < count($units) - 1) {
            $bytes /= 1024;
            $i++;
        }

        return round($bytes, 2) . ' ' . $units[$i];
    }

    // =============================================
    // 6-AXIS METADATA RELATIONSHIPS
    // =============================================

    /**
     * Get the subject this document belongs to.
     */
    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    /**
     * Get the class this document belongs to.
     */
    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class, 'class_id');
    }

    /**
     * Get the academic context (year, semester, level) for this document.
     */
    public function academicContext(): BelongsTo
    {
        return $this->belongsTo(AcademicContext::class, 'context_id');
    }

    /**
     * Get the teacher (user) who uploaded this document.
     */
    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    // =============================================
    // SCOPES
    // =============================================

    /**
     * Scope to filter documents by type.
     */
    public function scopeOfType($query, string $type)
    {
        return $query->where('type', $type);
    }

    /**
     * Scope to filter documents by academic year.
     */
    public function scopeForYear($query, string $year)
    {
        return $query->whereHas('academicContext', function ($q) use ($year) {
            $q->where('year', $year);
        });
    }

    /**
     * Scope to filter documents by semester.
     */
    public function scopeForSemester($query, string $semester)
    {
        return $query->whereHas('academicContext', function ($q) use ($semester) {
            $q->where('semester', $semester);
        });
    }

    /**
     * Scope to filter documents by education level.
     */
    public function scopeForLevel($query, string $level)
    {
        return $query->whereHas('academicContext', function ($q) use ($level) {
            $q->where('level', $level);
        });
    }

    /**
     * Scope to filter documents by teacher.
     */
    public function scopeByTeacher($query, int $teacherId)
    {
        return $query->where('teacher_id', $teacherId);
    }
}
