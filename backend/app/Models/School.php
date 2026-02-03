<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class School extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'address',
    ];

    /**
     * Get all classes belonging to this school.
     */
    public function classes(): HasMany
    {
        return $this->hasMany(SchoolClass::class);
    }

    /**
     * Get all documents for classes in this school.
     */
    public function documents(): HasMany
    {
        return $this->hasManyThrough(
            Document::class,
            SchoolClass::class,
            'school_id',  // Foreign key on classes table
            'class_id',   // Foreign key on documents table
            'id',         // Local key on schools table
            'id'          // Local key on classes table
        );
    }
}
