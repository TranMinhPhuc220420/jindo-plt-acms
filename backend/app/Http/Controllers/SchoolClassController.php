<?php

namespace App\Http\Controllers;

use App\Http\Requests\SchoolClass\StoreSchoolClassRequest;
use App\Http\Requests\SchoolClass\UpdateSchoolClassRequest;
use App\Models\SchoolClass;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SchoolClassController extends Controller
{
    /**
     * Display a listing of classes.
     */
    public function index(Request $request): JsonResponse
    {
        $query = SchoolClass::with('school');

        // Filter by school
        if ($request->has('school_id') && $request->school_id) {
            $query->where('school_id', $request->school_id);
        }

        // Search by name
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhereHas('school', function ($sq) use ($search) {
                      $sq->where('name', 'like', "%{$search}%");
                  });
            });
        }

        // Sorting
        $sortField = $request->get('sort_field', 'name');
        $sortOrder = $request->get('sort_order', 'asc');
        
        if ($sortField === 'school') {
            $query->join('schools', 'classes.school_id', '=', 'schools.id')
                  ->orderBy('schools.name', $sortOrder)
                  ->select('classes.*');
        } else {
            $query->orderBy($sortField, $sortOrder);
        }

        // Include document count
        $query->withCount('documents');

        // Pagination
        $perPage = $request->get('per_page', 15);
        $classes = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $classes->items(),
            'meta' => [
                'current_page' => $classes->currentPage(),
                'last_page' => $classes->lastPage(),
                'per_page' => $classes->perPage(),
                'total' => $classes->total(),
            ],
        ]);
    }

    /**
     * Store a newly created class.
     */
    public function store(StoreSchoolClassRequest $request): JsonResponse
    {
        $class = SchoolClass::create($request->validated());
        $class->load('school');

        return response()->json([
            'success' => true,
            'message' => 'Thêm lớp thành công.',
            'data' => $class,
        ], 201);
    }

    /**
     * Display the specified class.
     */
    public function show(SchoolClass $class): JsonResponse
    {
        $class->load('school');
        $class->loadCount('documents');

        return response()->json([
            'success' => true,
            'data' => $class,
        ]);
    }

    /**
     * Update the specified class.
     */
    public function update(UpdateSchoolClassRequest $request, SchoolClass $class): JsonResponse
    {
        $class->update($request->validated());
        $class->load('school');

        return response()->json([
            'success' => true,
            'message' => 'Cập nhật lớp thành công.',
            'data' => $class,
        ]);
    }

    /**
     * Remove the specified class.
     */
    public function destroy(SchoolClass $class): JsonResponse
    {
        // Check for referential integrity
        $documentCount = $class->documents()->count();

        if ($documentCount > 0) {
            return response()->json([
                'success' => false,
                'message' => "Không thể xóa lớp này vì có {$documentCount} tài liệu đang liên kết.",
                'linked_documents' => $documentCount,
            ], 422);
        }

        $class->delete();

        return response()->json([
            'success' => true,
            'message' => 'Xóa lớp thành công.',
        ]);
    }

    /**
     * Get all classes for dropdown (no pagination).
     */
    public function all(Request $request): JsonResponse
    {
        $query = SchoolClass::with('school:id,name')->orderBy('name');

        // Filter by school if provided
        if ($request->has('school_id') && $request->school_id) {
            $query->where('school_id', $request->school_id);
        }

        $classes = $query->get(['id', 'name', 'school_id']);

        return response()->json([
            'success' => true,
            'data' => $classes,
        ]);
    }
}
