<?php

namespace App\Http\Requests\Document;

use App\Models\Document;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreDocumentRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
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
            'title' => ['required', 'string', 'max:255'],
            'type' => ['required', 'string', Rule::in(array_keys(Document::TYPES))],
            'description' => ['nullable', 'string', 'max:1000'],

            // 6-Axis metadata (required)
            'subject_id' => ['required', 'integer', 'exists:subjects,id'],
            'class_id' => ['required', 'integer', 'exists:classes,id'],
            'context_id' => ['required', 'integer', 'exists:academic_contexts,id'],

            // File upload
            'file' => [
                'required',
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
            'type.required' => 'Loại tài liệu là bắt buộc.',
            'type.in' => 'Loại tài liệu không hợp lệ.',
            'subject_id.required' => 'Vui lòng chọn môn học.',
            'subject_id.exists' => 'Môn học không tồn tại.',
            'class_id.required' => 'Vui lòng chọn lớp học.',
            'class_id.exists' => 'Lớp học không tồn tại.',
            'context_id.required' => 'Vui lòng chọn học kỳ.',
            'context_id.exists' => 'Học kỳ không tồn tại.',
            'file.required' => 'Vui lòng tải lên file tài liệu.',
            'file.mimes' => 'File phải có định dạng: pdf, doc, docx, xls, xlsx, ppt, pptx.',
            'file.max' => 'Dung lượng file tối đa là 20MB.',
            'file.uploaded' => 'Tải file thất bại. Kích thước file có thể lớn hơn giới hạn cho phép của server.',
        ];
    }

    /**
     * Get custom attributes for validation errors.
     *
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'title' => 'tiêu đề',
            'type' => 'loại tài liệu',
            'subject_id' => 'môn học',
            'class_id' => 'lớp học',
            'context_id' => 'học kỳ',
            'file' => 'file tài liệu',
        ];
    }
}
