<?php

namespace App\Http\Controllers;

use App\Http\Requests\AcademicContext\StoreAcademicContextRequest;
use App\Http\Requests\AcademicContext\UpdateAcademicContextRequest;
use App\Models\AcademicContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AcademicContextController extends Controller
{
    /**
     * Display a listing of academic contexts.
     */
    public function index(Request $request): JsonResponse
    {
        $query = AcademicContext::query();

        // Filter by year
        if ($request->has('year') && $request->year) {
            $query->where('year', $request->year);
        }

        // Filter by semester
        if ($request->has('semester') && $request->semester) {
            $query->where('semester', $request->semester);
        }

        // Filter by level
        if ($request->has('level') && $request->level) {
            $query->where('level', $request->level);
        }

        // Search
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('year', 'like', "%{$search}%")
                  ->orWhere('level', 'like', "%{$search}%");
            });
        }

        // Sorting
        $sortField = $request->get('sort_field', 'year');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortField, $sortOrder)
              ->orderBy('semester', 'asc');

        // Include document count
        $query->withCount('documents');

        // Pagination
        $perPage = $request->get('per_page', 15);
        $contexts = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $contexts->items(),
            'meta' => [
                'current_page' => $contexts->currentPage(),
                'last_page' => $contexts->lastPage(),
                'per_page' => $contexts->perPage(),
                'total' => $contexts->total(),
            ],
        ]);
    }

    /**
     * Store a newly created academic context.
     */
    public function store(StoreAcademicContextRequest $request): JsonResponse
    {
        $context = AcademicContext::create($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Thêm bối cảnh học thuật thành công.',
            'data' => $context,
        ], 201);
    }

    /**
     * Display the specified academic context.
     */
    public function show(AcademicContext $context): JsonResponse
    {
        $context->loadCount('documents');

        return response()->json([
            'success' => true,
            'data' => $context,
        ]);
    }

    /**
     * Update the specified academic context.
     */
    public function update(UpdateAcademicContextRequest $request, AcademicContext $context): JsonResponse
    {
        $context->update($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Cập nhật bối cảnh học thuật thành công.',
            'data' => $context,
        ]);
    }

    /**
     * Remove the specified academic context.
     */
    public function destroy(AcademicContext $context): JsonResponse
    {
        // Check for referential integrity
        $documentCount = $context->documents()->count();

        if ($documentCount > 0) {
            return response()->json([
                'success' => false,
                'message' => "Không thể xóa bối cảnh này vì có {$documentCount} tài liệu đang liên kết.",
                'linked_documents' => $documentCount,
            ], 422);
        }

        $context->delete();

        return response()->json([
            'success' => true,
            'message' => 'Xóa bối cảnh học thuật thành công.',
        ]);
    }

    /**
     * Get all academic contexts for dropdown (no pagination).
     */
    public function all(): JsonResponse
    {
        $contexts = AcademicContext::orderBy('year', 'desc')
            ->orderBy('semester', 'asc')
            ->get(['id', 'year', 'semester', 'level']);

        return response()->json([
            'success' => true,
            'data' => $contexts,
        ]);
    }

    /**
     * Get available years for dropdown.
     */
    public function years(): JsonResponse
    {
        $years = AcademicContext::distinct()
            ->orderBy('year', 'desc')
            ->pluck('year');

        return response()->json([
            'success' => true,
            'data' => $years,
        ]);
    }

    /**
     * Get available levels for dropdown.
     */
    public function levels(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                ['value' => 'Associate', 'label' => 'Cao đẳng'],
                ['value' => 'Bachelor', 'label' => 'Đại học'],
            ],
        ]);
    }
}
