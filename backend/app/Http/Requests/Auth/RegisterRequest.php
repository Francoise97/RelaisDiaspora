<?php

// app/Http/Requests/Auth/RegisterRequest.php

namespace App\Http\Requests\Auth;

use App\Enums\Role;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'email' => ['required', 'email', 'max:255', 'unique:utilisateur,email'],
            'mot_de_passe' => ['required', 'confirmed', Password::min(8)],
            'pseudo' => ['required', 'string', 'max:50', 'unique:utilisateur,pseudo'],
            'role' => ['required', Rule::in([Role::Client->value, Role::Intervenant->value])],
            'telephone' => ['nullable', 'string', 'max:20'],
        ];
    }
}
