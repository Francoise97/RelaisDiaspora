<?php

namespace App\Http\Requests\Moderation;

use App\Modules\Missions\Models\Mission;
use App\Modules\Moderation\Models\Litige;
use Illuminate\Foundation\Http\FormRequest;

class StoreLitigeRequest extends FormRequest
{
    public function authorize(): bool
    {
        $mission = $this->route('mission');

        return $mission instanceof Mission
            && ($this->user()?->can('create', [Litige::class, $mission]) ?? false);
    }

    public function rules(): array
    {
        return [
            'motif' => ['required', 'string', 'min:5', 'max:2000'],
        ];
    }
}
