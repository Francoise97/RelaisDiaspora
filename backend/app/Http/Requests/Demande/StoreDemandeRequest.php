<?php

// app/Http/Requests/Demande/StoreDemandeRequest.php

namespace App\Http\Requests\Demande;

use App\Enums\TypeDemande;
use App\Modules\Requests\Models\Demande;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreDemandeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Demande::class) ?? false;
    }

    public function rules(): array
    {
        return [
            'type_demande' => ['required', Rule::enum(TypeDemande::class)],
            'titre' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:5000'],
            'budget_plafond' => ['nullable', 'integer', 'min:100'],
            'lieu' => ['required', 'string', 'max:500'],
            'delai_souhaite' => ['nullable', 'date', 'after:now'],
            'donnees_specifiques' => ['nullable', 'array'],
        ];
    }

    public function messages(): array
    {
        return [
            'type_demande.required' => 'Le type de demande est obligatoire.',
            'titre.required' => 'Le titre est obligatoire.',
            'lieu.required' => 'Le lieu est obligatoire.',
            'budget_plafond.min' => 'Le budget minimum est de 100 FCFA.',
        ];
    }
}
