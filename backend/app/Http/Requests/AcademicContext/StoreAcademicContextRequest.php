<?php

namespace App\Http\Requests\AcademicContext;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAcademicContextRequest extends FormRequest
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
            'year' => [
                'required',
                'string',
                'regex:/^\d{4}-\d{4}$/', // Format: 2025-2026
                function ($attribute, $value, $fail) {
                    $years = explode('-', $value);
                    if (count($years) === 2) {
                        $startYear = (int) $years[0];
                        $endYear = (int) $years[1];
                        if ($endYear !== $startYear + 1) {
                            $fail('Năm học phải liên tiếp (ví dụ: 2025-2026).');
                        }
                    }
                },
            ],
            'semester' => [
                'required',
                'integer',
                'in:1,2,3', // Semester 1, 2, or 3 (summer)
            ],
            'level' => [
                'required',
                'string',
                Rule::in(['Associate', 'Bachelor']),
            ],
        ];
    }

    /**
     * Get custom validation messages.
     */
    public function messages(): array
    {
        return [
            'year.required' => 'Năm học là bắt buộc.',
            'year.regex' => 'Năm học phải có định dạng YYYY-YYYY (ví dụ: 2025-2026).',
            'semester.required' => 'Học kỳ là bắt buộc.',
            'semester.in' => 'Học kỳ phải là 1, 2 hoặc 3.',
            'level.required' => 'Trình độ là bắt buộc.',
            'level.in' => 'Trình độ phải là "Associate" hoặc "Bachelor".',
        ];
    }

    /**
     * Configure the validator instance.
     */
    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            // Check for duplicate combination
            if (!$validator->errors()->any()) {
                $exists = \App\Models\AcademicContext::where('year', $this->year)
                    ->where('semester', $this->semester)
                    ->where('level', $this->level)
                    ->exists();

                if ($exists) {
                    $validator->errors()->add('year', 'Bối cảnh học thuật này đã tồn tại (năm, học kỳ, trình độ).');
                }
            }
        });
    }
}
