<?php

namespace App\Modules\Moderation\Services;

use App\Enums\NiveauAlerte;
use App\Enums\StatutAlerte;
use App\Enums\TypeAlerte;
use App\Modules\Moderation\Models\Alerte;

class ContactAlertService
{
    /**
     * @param  array{type: TypeAlerte, score: float}  $detection
     */
    public function raise(
        int|string|null $userId,
        array $detection,
        int|string|null $missionId = null,
        int|string|null $messageId = null,
    ): Alerte {
        return Alerte::create([
            'utilisateur_id' => $userId,
            'message_id' => $messageId,
            'mission_id' => $missionId,
            'type_alerte' => $detection['type']->value,
            'niveau' => $detection['type'] === TypeAlerte::Contournement
                ? NiveauAlerte::Critique->value
                : NiveauAlerte::Warning->value,
            'statut' => StatutAlerte::Ouverte->value,
        ]);
    }
}
