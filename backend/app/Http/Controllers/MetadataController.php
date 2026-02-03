<?php

namespace App\Http\Controllers;

use App\Models\AcademicContext;
use App\Models\Document;
use App\Models\School;
use App\Models\SchoolClass;
use App\Models\Subject;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MetadataController extends Controller
{
    /**
     * Get all schools.
     */
    public function schools(): JsonResponse
    {
        $schools = School::orderBy('name')->get(['id', 'name', 'address']);
        
        return response()->json(['data' => $schools]);
    }

    /**
     * Get classes, optionally filtered by school.
     */
    public function classes(Request $request): JsonResponse
    {
        $query = SchoolClass::with('school')->orderBy('name');

        if ($request->filled('school_id')) {
            $query->where('school_id', $request->school_id);
        }

        $classes = $query->get(['id', 'name', 'school_id']);

        return response()->json(['data' => $classes]);
    }

    /**
     * Get all subjects.
     */
    public function subjects(): JsonResponse
    {
        $subjects = Subject::orderBy('code')->get(['id', 'name', 'code']);
        
        return response()->json(['data' => $subjects]);
    }

    /**
     * Get all academic contexts.
     */
    public function academicContexts(): JsonResponse
    {
        $contexts = AcademicContext::orderBy('year', 'desc')
            ->orderBy('semester')
            ->get(['id', 'year', 'semester', 'level']);

        // Add display name
        $contexts = $contexts->map(function ($context) {
            $context->display_name = "{$context->year} - HK{$context->semester} ({$context->level})";
            return $context;
        });
        
        return response()->json(['data' => $contexts]);
    }

    /**
     * Get document types.
     */
    public function documentTypes(): JsonResponse
    {
        $types = collect(Document::TYPES)->map(function ($label, $value) {
            return [
                'value' => $value,
                'label' => $label,
            ];
        })->values();

        return response()->json(['data' => $types]);
    }

    /**
     * Get all metadata for filter dropdowns.
     */
    public function all(): JsonResponse
    {
        return response()->json([
            'data' => [
                'schools' => School::orderBy('name')->get(['id', 'name']),
                'classes' => SchoolClass::with('school:id,name')
                    ->orderBy('name')
                    ->get(['id', 'name', 'school_id']),
                'subjects' => Subject::orderBy('code')->get(['id', 'name', 'code']),
                'academic_contexts' => AcademicContext::orderBy('year', 'desc')
                    ->orderBy('semester')
                    ->get()
                    ->map(function ($ctx) {
                        return [
                            'id' => $ctx->id,
                            'year' => $ctx->year,
                            'semester' => $ctx->semester,
                            'level' => $ctx->level,
                            'display_name' => "{$ctx->year} - HK{$ctx->semester} ({$ctx->level})",
                        ];
                    }),
                'document_types' => collect(Document::TYPES)->map(function ($label, $value) {
                    return ['value' => $value, 'label' => $label];
                })->values(),
            ],
        ]);
    }
}
