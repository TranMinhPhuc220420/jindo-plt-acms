<?php

namespace App\Http\Requests\SchoolClass;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSchoolClassRequest extends FormRequest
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
        $classId = $this->route('class');
        $schoolId = $this->school_id ?? $this->route('class')->school_id ?? null;

        return [
            'name' => [
                'sometimes',
                'required',
                'string',
                'max:100',
                Rule::unique('classes', 'name')
                    ->where(function ($query) use ($schoolId) {
                        return $query->where('school_id', $schoolId);
                    })
                    ->ignore($classId),
            ],
            'school_id' => ['sometimes', 'required', 'integer', 'exists:schools,id'],
        ];
    }

    /**
     * Get custom validation messages.
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Tên lớp là bắt buộc.',
            'name.max' => 'Tên lớp không được vượt quá 100 ký tự.',
            'name.unique' => 'Tên lớp này đã tồn tại trong trường đã chọn.',
            'school_id.required' => 'Vui lòng chọn trường.',
            'school_id.exists' => 'Trường không tồn tại.',
        ];
    }
}
