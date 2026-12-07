<?php

namespace App\Http\Requests\Moderation;

use App\Modules\Moderation\Models\Litige;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ResolveLitigeRequest extends FormRequest
{
    public function authorize(): bool
    {
        $litige = $this->route('litige');

        return $litige instanceof Litige
            && ($this->user()?->can('resolve', $litige) ?? false);
    }

    public function rules(): array
    {
        return [
            'decision' => ['required', Rule::in(['remboursement', 'versement'])],
            'commentaire' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
