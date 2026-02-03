<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AcademicContext extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'year',
        'semester',
        'level',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'semester' => 'string',
        'level' => 'string',
    ];

    /**
     * Get the display name for this academic context.
     */
    public function getDisplayNameAttribute(): string
    {
        return "{$this->year} - Semester {$this->semester} ({$this->level})";
    }

    /**
     * Get all documents for this academic context.
     */
    public function documents(): HasMany
    {
        return $this->hasMany(Document::class, 'context_id');
    }
}
