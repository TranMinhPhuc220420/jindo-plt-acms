<?php

namespace App\Http\Controllers;

use App\Http\Requests\School\StoreSchoolRequest;
use App\Http\Requests\School\UpdateSchoolRequest;
use App\Models\School;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SchoolController extends Controller
{
    /**
     * Display a listing of schools.
     */
    public function index(Request $request): JsonResponse
    {
        $query = School::query();

        // Search by name or address
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('address', 'like', "%{$search}%");
            });
        }

        // Sorting
        $sortField = $request->get('sort_field', 'name');
        $sortOrder = $request->get('sort_order', 'asc');
        $query->orderBy($sortField, $sortOrder);

        // Include counts
        $query->withCount('classes');

        // Pagination
        $perPage = $request->get('per_page', 15);
        $schools = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $schools->items(),
            'meta' => [
                'current_page' => $schools->currentPage(),
                'last_page' => $schools->lastPage(),
                'per_page' => $schools->perPage(),
                'total' => $schools->total(),
            ],
        ]);
    }

    /**
     * Store a newly created school.
     */
    public function store(StoreSchoolRequest $request): JsonResponse
    {
        $school = School::create($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Thêm trường thành công.',
            'data' => $school,
        ], 201);
    }

    /**
     * Display the specified school.
     */
    public function show(School $school): JsonResponse
    {
        $school->loadCount('classes');
        $school->load('classes');

        return response()->json([
            'success' => true,
            'data' => $school,
        ]);
    }

    /**
     * Update the specified school.
     */
    public function update(UpdateSchoolRequest $request, School $school): JsonResponse
    {
        $school->update($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Cập nhật trường thành công.',
            'data' => $school,
        ]);
    }

    /**
     * Remove the specified school.
     */
    public function destroy(School $school): JsonResponse
    {
        // Check for referential integrity
        $classCount = $school->classes()->count();
        
        if ($classCount > 0) {
            // Check if any classes have documents
            $documentCount = $school->classes()
                ->withCount('documents')
                ->get()
                ->sum('documents_count');

            if ($documentCount > 0) {
                return response()->json([
                    'success' => false,
                    'message' => "Không thể xóa trường này vì có {$documentCount} tài liệu đang liên kết với các lớp của trường.",
                    'linked_documents' => $documentCount,
                    'linked_classes' => $classCount,
                ], 422);
            }

            return response()->json([
                'success' => false,
                'message' => "Không thể xóa trường này vì có {$classCount} lớp đang thuộc trường. Vui lòng xóa các lớp trước.",
                'linked_classes' => $classCount,
            ], 422);
        }

        $school->delete();

        return response()->json([
            'success' => true,
            'message' => 'Xóa trường thành công.',
        ]);
    }

    /**
     * Get all schools for dropdown (no pagination).
     */
    public function all(): JsonResponse
    {
        $schools = School::orderBy('name')->get(['id', 'name']);

        return response()->json([
            'success' => true,
            'data' => $schools,
        ]);
    }
}
