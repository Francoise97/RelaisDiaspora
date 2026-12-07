<?php
// app/Http/Requests/Mission/UpdateEtapeRequest.php

namespace App\Http\Requests\Mission;

use Illuminate\Foundation\Http\FormRequest;

class UpdateEtapeRequest extends FormRequest
{
    public function authorize(): bool
    {
        $mission = $this->route('mission');
        return $this->user()->can('updateStatus', $mission);
    }

    public function rules(): array
    {
        return [
            'type_etape' => ['required', 'string', 'max:30'],
            'description' => ['nullable', 'string', 'max:2000'],
            'photo' => ['nullable', 'image', 'max:5120'], // 5 Mo
        ];
    }
}