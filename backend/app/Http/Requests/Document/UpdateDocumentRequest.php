<?php

namespace App\Http\Requests\Document;

use App\Models\Document;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateDocumentRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        // Check if user owns the document
        $document = $this->route('document');
        return $document && $document->teacher_id === $this->user()->id;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            // Document metadata
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'type' => ['sometimes', 'required', 'string', Rule::in(array_keys(Document::TYPES))],
            'description' => ['nullable', 'string', 'max:1000'],

            // 6-Axis metadata (optional for update)
            'subject_id' => ['sometimes', 'required', 'integer', 'exists:subjects,id'],
            'class_id' => ['sometimes', 'required', 'integer', 'exists:classes,id'],
            'context_id' => ['sometimes', 'required', 'integer', 'exists:academic_contexts,id'],

            // File upload (optional for update)
            'file' => [
                'sometimes',
                'file',
                'mimes:pdf,doc,docx,xls,xlsx,ppt,pptx',
                'max:20480', // 20MB
            ],
        ];
    }

    /**
     * Get custom messages for validation errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'Tiêu đề tài liệu là bắt buộc.',
            'type.in' => 'Loại tài liệu không hợp lệ.',
            'subject_id.exists' => 'Môn học không tồn tại.',
            'class_id.exists' => 'Lớp học không tồn tại.',
            'context_id.exists' => 'Học kỳ không tồn tại.',
            'file.mimes' => 'File phải có định dạng: pdf, doc, docx, xls, xlsx, ppt, pptx.',
            'file.max' => 'Dung lượng file tối đa là 20MB.',
        ];
    }
}
