<?php

namespace App\Http\Requests\Mission;

use App\Modules\Missions\Models\Mission;
use Illuminate\Foundation\Http\FormRequest;

class ConfirmDeliveryRequest extends FormRequest
{
    public function authorize(): bool
    {
        $mission = $this->route('mission');

        return $mission instanceof Mission
            && ($this->user()?->can('confirmDelivery', $mission) ?? false);
    }

    public function rules(): array
    {
        return [
            'code_remise' => ['required', 'string', 'size:8', 'regex:/^[A-Z0-9]{8}$/'],
        ];
    }
}
