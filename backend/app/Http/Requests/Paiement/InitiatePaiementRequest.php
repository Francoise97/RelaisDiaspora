<?php
// app/Http/Requests/Paiement/InitiatePaiementRequest.php

namespace App\Http\Requests\Paiement;

use Illuminate\Foundation\Http\FormRequest;

class InitiatePaiementRequest extends FormRequest
{
    public function authorize(): bool
    {
        $mission = $this->route('mission');
        return $this->user()->can('initiate', [\App\Modules\Payments\Models\Paiement::class, $mission]);
    }

    public function rules(): array
    {
        return [
            // Le montant est généralement pris depuis l'offre acceptée
            // On peut le laisser en lecture seule
        ];
    }
}