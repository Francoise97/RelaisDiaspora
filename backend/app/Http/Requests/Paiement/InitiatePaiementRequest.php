<?php

// app/Http/Requests/Paiement/InitiatePaiementRequest.php

namespace App\Http\Requests\Paiement;

use App\Modules\Payments\Models\Paiement;
use Illuminate\Foundation\Http\FormRequest;

class InitiatePaiementRequest extends FormRequest
{
    public function authorize(): bool
    {
        $mission = $this->route('mission');

        return $mission !== null
            && ($this->user()?->can('initiate', [Paiement::class, $mission]) ?? false);
    }

    public function rules(): array
    {
        return [];
    }
}
