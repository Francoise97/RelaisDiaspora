<?php

use App\Modules\Identity\Models\User;
use App\Modules\Missions\Models\Mission;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('missions.{missionId}', function (User $user, int $missionId): bool {
    $mission = Mission::query()->find($missionId);

    return $mission !== null && $mission->isParticipant($user);
});
