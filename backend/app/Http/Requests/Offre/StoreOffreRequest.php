<?php

// app/Http/Requests/Offre/StoreOffreRequest.php

namespace App\Http\Requests\Offre;

use App\Modules\Requests\Models\Demande;
use Illuminate\Foundation\Http\FormRequest;

class StoreOffreRequest extends FormRequest
{
    public function authorize(): bool
    {
        $demande = $this->route('demande');

        return $demande instanceof Demande
            && ($this->user()?->can('createOffer', $demande) ?? false);
    }

    public function rules(): array
    {
        return [
            'prix_propose' => ['required', 'integer', 'min:100'],
            'delai_propose' => ['nullable', 'date', 'after:now'],
            'message' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
