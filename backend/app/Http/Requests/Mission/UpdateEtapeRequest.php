<?php

// app/Http/Requests/Mission/UpdateEtapeRequest.php

namespace App\Http\Requests\Mission;

use App\Enums\StatutMission;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateEtapeRequest extends FormRequest
{
    public function authorize(): bool
    {
        $mission = $this->route('mission');

        return $mission !== null && ($this->user()?->can('updateStatus', $mission) ?? false);
    }

    public function rules(): array
    {
        return [
            'type_etape' => ['required', Rule::in([
                StatutMission::EnCours->value,
                StatutMission::PreuveDeposee->value,
                StatutMission::EnRoute->value,
                StatutMission::Livree->value,
            ])],
            'description' => ['nullable', 'string', 'max:2000'],
            'photo' => [
                'nullable',
                'image',
                'mimes:jpg,jpeg,png',
                'dimensions:max_width=5000,max_height=5000',
                'max:5120',
            ],
        ];
    }
}
