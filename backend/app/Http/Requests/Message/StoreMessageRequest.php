<?php

// app/Http/Requests/Message/StoreMessageRequest.php

namespace App\Http\Requests\Message;

use App\Modules\Messaging\Models\Message;
use Illuminate\Foundation\Http\FormRequest;

class StoreMessageRequest extends FormRequest
{
    public function authorize(): bool
    {
        $mission = $this->route('mission');

        return $mission !== null
            && ($this->user()?->can('create', [Message::class, $mission]) ?? false);
    }

    public function rules(): array
    {
        return [
            'contenu' => ['required', 'string', 'max:2000'],
        ];
    }

    public function messages(): array
    {
        return [
            'contenu.required' => 'Le message ne peut pas être vide.',
            'contenu.max' => 'Le message ne peut pas dépasser 2000 caractères.',
        ];
    }
}
