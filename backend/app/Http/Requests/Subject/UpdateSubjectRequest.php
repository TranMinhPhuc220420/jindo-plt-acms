<?php

namespace App\Http\Requests\Subject;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSubjectRequest extends FormRequest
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
     */
    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'code' => [
                'sometimes',
                'required',
                'string',
                'max:20',
                'regex:/^[A-Z0-9_-]+$/i',
                Rule::unique('subjects', 'code')->ignore($this->route('subject')),
            ],
            'description' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * Get custom validation messages.
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Tên môn học là bắt buộc.',
            'name.max' => 'Tên môn học không được vượt quá 255 ký tự.',
            'code.required' => 'Mã môn học là bắt buộc.',
            'code.max' => 'Mã môn học không được vượt quá 20 ký tự.',
            'code.regex' => 'Mã môn học chỉ được chứa chữ cái, số, dấu gạch ngang và gạch dưới.',
            'code.unique' => 'Mã môn học này đã tồn tại.',
            'description.max' => 'Mô tả không được vượt quá 1000 ký tự.',
        ];
    }

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        if ($this->has('code')) {
            $this->merge([
                'code' => strtoupper($this->code),
            ]);
        }
    }
}
