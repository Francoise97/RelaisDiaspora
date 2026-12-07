<?php
// app/Http/Requests/Message/StoreMessageRequest.php

namespace App\Http\Requests\Message;

use Illuminate\Foundation\Http\FormRequest;

class StoreMessageRequest extends FormRequest
{
    public function authorize(): bool
    {
        $mission = $this->route('mission');
        return $this->user()->can('create', [\App\Modules\Messaging\Models\Message::class, $mission]);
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