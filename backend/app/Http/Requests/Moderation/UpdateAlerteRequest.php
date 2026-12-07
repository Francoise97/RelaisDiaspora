<?php

namespace App\Http\Requests\Moderation;

use App\Modules\Moderation\Models\Alerte;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAlerteRequest extends FormRequest
{
    public function authorize(): bool
    {
        $alerte = $this->route('alerte');

        return $alerte instanceof Alerte
            && ($this->user()?->can('update', $alerte) ?? false);
    }

    public function rules(): array
    {
        return [
            'statut' => ['required', Rule::in(['traitee', 'ignoree'])],
        ];
    }
}
