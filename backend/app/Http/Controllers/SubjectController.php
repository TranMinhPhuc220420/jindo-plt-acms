<?php

namespace App\Http\Controllers;

use App\Http\Requests\Subject\StoreSubjectRequest;
use App\Http\Requests\Subject\UpdateSubjectRequest;
use App\Models\Subject;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SubjectController extends Controller
{
    /**
     * Display a listing of subjects.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Subject::query();

        // Search by name or code
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('code', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Sorting
        $sortField = $request->get('sort_field', 'code');
        $sortOrder = $request->get('sort_order', 'asc');
        $query->orderBy($sortField, $sortOrder);

        // Include document count
        $query->withCount('documents');

        // Pagination
        $perPage = $request->get('per_page', 15);
        $subjects = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $subjects->items(),
            'meta' => [
                'current_page' => $subjects->currentPage(),
                'last_page' => $subjects->lastPage(),
                'per_page' => $subjects->perPage(),
                'total' => $subjects->total(),
            ],
        ]);
    }

    /**
     * Store a newly created subject.
     */
    public function store(StoreSubjectRequest $request): JsonResponse
    {
        $subject = Subject::create($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Thêm môn học thành công.',
            'data' => $subject,
        ], 201);
    }

    /**
     * Display the specified subject.
     */
    public function show(Subject $subject): JsonResponse
    {
        $subject->loadCount('documents');

        return response()->json([
            'success' => true,
            'data' => $subject,
        ]);
    }

    /**
     * Update the specified subject.
     */
    public function update(UpdateSubjectRequest $request, Subject $subject): JsonResponse
    {
        $subject->update($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Cập nhật môn học thành công.',
            'data' => $subject,
        ]);
    }

    /**
     * Remove the specified subject.
     */
    public function destroy(Subject $subject): JsonResponse
    {
        // Check for referential integrity
        $documentCount = $subject->documents()->count();

        if ($documentCount > 0) {
            return response()->json([
                'success' => false,
                'message' => "Không thể xóa môn học này vì có {$documentCount} tài liệu đang liên kết.",
                'linked_documents' => $documentCount,
            ], 422);
        }

        $subject->delete();

        return response()->json([
            'success' => true,
            'message' => 'Xóa môn học thành công.',
        ]);
    }

    /**
     * Get all subjects for dropdown (no pagination).
     */
    public function all(): JsonResponse
    {
        $subjects = Subject::orderBy('code')->get(['id', 'name', 'code']);

        return response()->json([
            'success' => true,
            'data' => $subjects,
        ]);
    }
}
