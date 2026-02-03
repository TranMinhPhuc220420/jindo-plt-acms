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
     * Get comprehensive document statistics for dashboard.
     */
    public function statistics(): JsonResponse
    {
        $userId = auth()->id();

        // Total document count
        $total = Document::where('teacher_id', $userId)->count();

        // Count by document type
        $byType = Document::where('teacher_id', $userId)
            ->selectRaw('type, COUNT(*) as count')
            ->groupBy('type')
            ->get()
            ->map(fn($item) => [
                'type' => $item->type,
                'count' => $item->count,
            ])
            ->values();

        // Count by subject
        $bySubject = Document::where('teacher_id', $userId)
            ->with('subject')
            ->selectRaw('subject_id, COUNT(*) as count')
            ->groupBy('subject_id')
            ->get()
            ->map(fn($item) => [
                'subject_id' => $item->subject_id,
                'subject_name' => $item->subject->name ?? 'Unknown',
                'subject_code' => $item->subject->code ?? '',
                'count' => $item->count,
            ])
            ->values();

        // Count by academic context (year + semester)
        $byContext = Document::where('teacher_id', $userId)
            ->with('academicContext')
            ->selectRaw('context_id, COUNT(*) as count')
            ->groupBy('context_id')
            ->get()
            ->map(fn($item) => [
                'context_id' => $item->context_id,
                'year' => $item->academicContext->year ?? 'Unknown',
                'semester' => $item->academicContext->semester ?? 'Unknown',
                'level' => $item->academicContext->level ?? '',
                'count' => $item->count,
            ])
            ->values();

        // Group by year for column chart
        $byYear = Document::where('teacher_id', $userId)
            ->join('academic_contexts', 'documents.context_id', '=', 'academic_contexts.id')
            ->selectRaw('academic_contexts.year, academic_contexts.semester, COUNT(*) as count')
            ->groupBy('academic_contexts.year', 'academic_contexts.semester')
            ->orderBy('academic_contexts.year', 'desc')
            ->get()
            ->map(fn($item) => [
                'year' => $item->year,
                'semester' => $item->semester,
                'category' => $item->year . ' - HK' . $item->semester,
                'count' => $item->count,
            ])
            ->values();

        // Unique subjects count
        $subjectCount = Document::where('teacher_id', $userId)
            ->distinct('subject_id')
            ->count('subject_id');

        // Unique classes count
        $classCount = Document::where('teacher_id', $userId)
            ->distinct('class_id')
            ->count('class_id');

        // This semester's documents count (current semester detection)
        $currentMonth = now()->month;
        if ($currentMonth >= 1 && $currentMonth <= 5) {
            $currentSemester = 2; // Semester 2: Jan-May
        } elseif ($currentMonth >= 6 && $currentMonth <= 8) {
            $currentSemester = 3; // Summer: Jun-Aug
        } else {
            $currentSemester = 1; // Semester 1: Sep-Dec
        }
        $currentYear = now()->year;
        $academicYear = $currentMonth <= 5 ? ($currentYear - 1) . '-' . $currentYear : $currentYear . '-' . ($currentYear + 1);

        $thisSemester = Document::where('teacher_id', $userId)
            ->whereHas('academicContext', function ($q) use ($academicYear, $currentSemester) {
                $q->where('year', $academicYear)
                  ->where('semester', $currentSemester);
            })
            ->count();

        // Recent documents (latest 5 with full relationships)
        $recent = Document::where('teacher_id', $userId)
            ->with(['subject', 'schoolClass.school', 'academicContext'])
            ->latest('updated_at')
            ->take(5)
            ->get()
            ->map(fn($doc) => [
                'id' => $doc->id,
                'title' => $doc->title,
                'type' => $doc->type,
                'file_name' => $doc->file_name,
                'subject_name' => $doc->subject->name ?? '',
                'class_name' => $doc->schoolClass->name ?? '',
                'school_name' => $doc->schoolClass->school->name ?? '',
                'year' => $doc->academicContext->year ?? '',
                'semester' => $doc->academicContext->semester ?? '',
                'updated_at' => $doc->updated_at->toISOString(),
                'created_at' => $doc->created_at->toISOString(),
            ]);

        $stats = [
            'total' => $total,
            'subject_count' => $subjectCount,
            'class_count' => $classCount,
            'this_semester' => $thisSemester,
            'by_type' => $byType,
            'by_subject' => $bySubject,
            'by_context' => $byContext,
            'by_year' => $byYear,
            'recent' => $recent,
        ];

        return response()->json(['data' => $stats]);
    }

    /**
     * Preview document file - stream file content for in-browser viewing.
     * Supports PDF, Word, Excel, PowerPoint, and image files.
     */
    public function preview(Document $document)
    {
        // Check ownership
        if ($document->teacher_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        if (!$document->file_path || !Storage::disk('public')->exists($document->file_path)) {
            return response()->json(['message' => 'File not found'], 404);
        }

        $filePath = Storage::disk('public')->path($document->file_path);
        $mimeType = $document->mime_type ?? mime_content_type($filePath);
        $fileSize = Storage::disk('public')->size($document->file_path);

        // Supported preview MIME types
        $supportedTypes = [
            // PDF
            'application/pdf',
            // Word Documents
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            // Excel Documents
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            // PowerPoint Documents
            'application/vnd.ms-powerpoint',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            // Images (bonus support)
            'image/jpeg',
            'image/png',
            'image/gif',
            'image/webp',
        ];

        // Check if file type is supported for preview
        $isSupported = in_array($mimeType, $supportedTypes);

        // For non-supported types, return preview info with download fallback
        if (!$isSupported) {
            return response()->json([
                'supported' => false,
                'message' => 'Định dạng file không hỗ trợ xem trước. Vui lòng tải xuống để xem.',
                'file_name' => $document->file_name,
                'mime_type' => $mimeType,
                'download_url' => route('documents.download', $document->id),
            ], 200);
        }

        // Use Laravel's file response which handles ranges and headers correctly
        return response()->file($filePath, [
            'Content-Type' => $mimeType,
            'Content-Disposition' => 'inline; filename="' . basename($filePath) . '"',
        ]);
    }

    /**
     * Get preview metadata for a document (check if previewable).
     */
    public function previewInfo(Document $document): JsonResponse
    {
        // Check ownership
        if ($document->teacher_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        if (!$document->file_path || !Storage::disk('public')->exists($document->file_path)) {
            return response()->json(['message' => 'File not found'], 404);
        }

        $mimeType = $document->mime_type;

        // Check if file type supports preview
        $supportedTypes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'application/vnd.ms-powerpoint',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            'image/jpeg',
            'image/png',
            'image/gif',
            'image/webp',
        ];

        $isSupported = in_array($mimeType, $supportedTypes);
        $fileExtension = pathinfo($document->file_name, PATHINFO_EXTENSION);

        return response()->json([
            'id' => $document->id,
            'title' => $document->title,
            'file_name' => $document->file_name,
            'file_size' => $document->file_size,
            'mime_type' => $mimeType,
            'extension' => strtolower($fileExtension),
            'supported' => $isSupported,
            'preview_url' => $isSupported ? route('documents.preview', $document->id) : null,
            'download_url' => route('documents.download', $document->id),
        ]);
    }
}
