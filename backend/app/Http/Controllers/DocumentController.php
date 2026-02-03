<?php

namespace App\Http\Controllers;

use App\Http\Requests\Document\StoreDocumentRequest;
use App\Http\Requests\Document\UpdateDocumentRequest;
use App\Models\AcademicContext;
use App\Models\Document;
use App\Models\Subject;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class DocumentController extends Controller
{
    /**
     * Display a listing of documents with filtering.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Document::with(['subject', 'schoolClass.school', 'academicContext', 'teacher'])
            ->where('teacher_id', auth()->id());

        // Apply filters
        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        if ($request->filled('subject_id')) {
            $query->where('subject_id', $request->subject_id);
        }

        if ($request->filled('class_id')) {
            $query->where('class_id', $request->class_id);
        }

        if ($request->filled('context_id')) {
            $query->where('context_id', $request->context_id);
        }

        if ($request->filled('school_id')) {
            $query->whereHas('schoolClass', function ($q) use ($request) {
                $q->where('school_id', $request->school_id);
            });
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Sorting
        $sortField = $request->get('sort_field', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $allowedSortFields = ['title', 'type', 'created_at', 'updated_at', 'file_size'];
        
        if (in_array($sortField, $allowedSortFields)) {
            $query->orderBy($sortField, $sortOrder === 'asc' ? 'asc' : 'desc');
        }

        // Pagination
        $perPage = min($request->get('per_page', 10), 100);
        $documents = $query->paginate($perPage);

        return response()->json([
            'data' => $documents->items(),
            'meta' => [
                'current_page' => $documents->currentPage(),
                'last_page' => $documents->lastPage(),
                'per_page' => $documents->perPage(),
                'total' => $documents->total(),
            ],
        ]);
    }

    /**
     * Store a newly created document.
     */
    public function store(StoreDocumentRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $file = $request->file('file');

        // Get subject and context for path construction
        $subject = Subject::findOrFail($validated['subject_id']);
        $context = AcademicContext::findOrFail($validated['context_id']);

        // Build hierarchical path: documents/{year}/{semester}/{subject_code}/
        $storagePath = sprintf(
            'documents/%s/%s/%s',
            $context->year,
            $context->semester,
            $subject->code
        );

        // Generate unique filename
        $originalName = $file->getClientOriginalName();
        $extension = $file->getClientOriginalExtension();
        $filename = Str::slug(pathinfo($originalName, PATHINFO_FILENAME)) 
                    . '_' . time() 
                    . '.' . $extension;

        // Store file
        $filePath = $file->storeAs($storagePath, $filename, 'public');

        // Create document record
        $document = Document::create([
            'title' => $validated['title'],
            'type' => $validated['type'],
            'description' => $validated['description'] ?? null,
            'file_path' => $filePath,
            'file_name' => $originalName,
            'mime_type' => $file->getMimeType(),
            'file_size' => $file->getSize(),
            'subject_id' => $validated['subject_id'],
            'class_id' => $validated['class_id'],
            'context_id' => $validated['context_id'],
            'teacher_id' => auth()->id(),
        ]);

        $document->load(['subject', 'schoolClass.school', 'academicContext', 'teacher']);

        return response()->json([
            'message' => 'Tài liệu đã được tải lên thành công.',
            'data' => $document,
        ], 201);
    }

    /**
     * Display the specified document with full metadata for editing.
     */
    public function show(Document $document): JsonResponse
    {
        // Check ownership
        if ($document->teacher_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $document->load(['subject', 'schoolClass.school', 'academicContext', 'teacher']);

        // Prepare flattened data for form pre-filling
        $formData = [
            'id' => $document->id,
            'title' => $document->title,
            'description' => $document->description,
            'type' => $document->type,
            'subject_id' => $document->subject_id,
            'class_id' => $document->class_id,
            'context_id' => $document->context_id,
            'year' => $document->academicContext['year'],
            'semester' => $document->academicContext['semester'],
            'level' => $document->academicContext['level'],
            // Derived from school class
            'school_id' => $document->schoolClass['school_id'],
            // File info
            'file_name' => $document->file_name,
            'file_path' => $document->file_path,
            'file_size' => $document->file_size,
            'mime_type' => $document->mime_type,
            'file_url' => $document->file_path ? asset('storage/' . $document->file_path) : null,
        ];

        return response()->json([
            'data' => $document,
            'form_data' => $formData,
        ]);
    }

    /**
     * Update the specified document.
     */
    public function update(UpdateDocumentRequest $request, Document $document): JsonResponse
    {
        $validated = $request->validated();

        // Handle file replacement if new file uploaded
        if ($request->hasFile('file')) {
            $file = $request->file('file');

            // Get subject and context (use existing or new)
            $subjectId = $validated['subject_id'] ?? $document->subject_id;
            $contextId = $validated['context_id'] ?? $document->context_id;
            
            $subject = Subject::findOrFail($subjectId);
            $context = AcademicContext::findOrFail($contextId);

            // Build hierarchical path
            $storagePath = sprintf(
                'documents/%s/%s/%s',
                $context->year,
                $context->semester,
                $subject->code
            );

            // Delete old file
            if ($document->file_path && Storage::disk('public')->exists($document->file_path)) {
                Storage::disk('public')->delete($document->file_path);
            }

            // Store new file
            $originalName = $file->getClientOriginalName();
            $extension = $file->getClientOriginalExtension();
            $filename = Str::slug(pathinfo($originalName, PATHINFO_FILENAME)) 
                        . '_' . time() 
                        . '.' . $extension;

            $filePath = $file->storeAs($storagePath, $filename, 'public');

            $validated['file_path'] = $filePath;
            $validated['file_name'] = $originalName;
            $validated['mime_type'] = $file->getMimeType();
            $validated['file_size'] = $file->getSize();
        }

        // Remove 'file' from validated data as it's not a model attribute
        unset($validated['file']);

        $document->update($validated);
        $document->load(['subject', 'schoolClass.school', 'academicContext', 'teacher']);

        return response()->json([
            'message' => 'Tài liệu đã được cập nhật thành công.',
            'data' => $document,
        ]);
    }

    /**
     * Remove the specified document (soft delete).
     */
    public function destroy(Document $document): JsonResponse
    {
        // Check ownership
        if ($document->teacher_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $document->delete();

        return response()->json([
            'message' => 'Tài liệu đã được xóa thành công.',
        ]);
    }

    /**
     * Permanently delete the document.
     */
    public function forceDestroy(int $id): JsonResponse
    {
        $document = Document::withTrashed()->findOrFail($id);

        // Check ownership
        if ($document->teacher_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Delete file from storage
        if ($document->file_path && Storage::disk('public')->exists($document->file_path)) {
            Storage::disk('public')->delete($document->file_path);
        }

        $document->forceDelete();

        return response()->json([
            'message' => 'Tài liệu đã được xóa vĩnh viễn.',
        ]);
    }

    /**
     * Restore a soft-deleted document.
     */
    public function restore(int $id): JsonResponse
    {
        $document = Document::withTrashed()->findOrFail($id);

        // Check ownership
        if ($document->teacher_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $document->restore();

        return response()->json([
            'message' => 'Tài liệu đã được khôi phục.',
            'data' => $document,
        ]);
    }

    /**
     * Download document file.
     */
    public function download(Document $document)
    {
        // Check ownership
        if ($document->teacher_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        if (!$document->file_path || !Storage::disk('public')->exists($document->file_path)) {
            return response()->json(['message' => 'File not found'], 404);
        }

        return Storage::disk('public')->download(
            $document->file_path,
            $document->file_name
        );
    }

    /**
     * Get document statistics for dashboard.
     */
    public function statistics(): JsonResponse
    {
        $userId = auth()->id();

        $stats = [
            'total' => Document::where('teacher_id', $userId)->count(),
            'by_type' => Document::where('teacher_id', $userId)
                ->selectRaw('type, COUNT(*) as count')
                ->groupBy('type')
                ->pluck('count', 'type'),
            'by_semester' => Document::where('teacher_id', $userId)
                ->with('academicContext')
                ->get()
                ->groupBy(fn($doc) => $doc->academicContext->semester ?? 'unknown')
                ->map->count(),
            'recent' => Document::where('teacher_id', $userId)
                ->with(['subject', 'schoolClass'])
                ->latest()
                ->take(5)
                ->get(),
        ];

        return response()->json(['data' => $stats]);
    }
}
