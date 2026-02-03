<?php

namespace App\Http\Requests\School;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSchoolRequest extends FormRequest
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
            'name' => [
                'sometimes',
                'required',
                'string',
                'max:255',
                Rule::unique('schools', 'name')->ignore($this->route('school')),
            ],
            'address' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * Get custom validation messages.
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Tên trường là bắt buộc.',
            'name.max' => 'Tên trường không được vượt quá 255 ký tự.',
            'name.unique' => 'Tên trường này đã tồn tại.',
            'address.max' => 'Địa chỉ không được vượt quá 500 ký tự.',
        ];
    }
}
