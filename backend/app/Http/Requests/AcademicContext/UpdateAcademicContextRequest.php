<?php

namespace App\Http\Requests\AcademicContext;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAcademicContextRequest extends FormRequest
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
                'sometimes',
                'required',
                'string',
                'regex:/^\d{4}-\d{4}$/',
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
                'sometimes',
                'required',
                'integer',
                'in:1,2,3',
            ],
            'level' => [
                'sometimes',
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
            if (!$validator->errors()->any()) {
                $contextId = $this->route('context');
                
                $year = $this->year ?? $this->route('context')->year;
                $semester = $this->semester ?? $this->route('context')->semester;
                $level = $this->level ?? $this->route('context')->level;

                $exists = \App\Models\AcademicContext::where('year', $year)
                    ->where('semester', $semester)
                    ->where('level', $level)
                    ->where('id', '!=', $contextId)
                    ->exists();

                if ($exists) {
                    $validator->errors()->add('year', 'Bối cảnh học thuật này đã tồn tại (năm, học kỳ, trình độ).');
                }
            }
        });
    }
}
