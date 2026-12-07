<?php
// app/Policies/MessagePolicy.php

namespace App\Policies;

use App\Modules\Identity\Models\User;
use App\Modules\Missions\Models\Mission;
use App\Modules\Messaging\Models\Message;

class MessagePolicy
{
    public function viewAny(User $user, Mission $mission): bool
    {
        return $mission->isParticipant($user);
    }

    public function create(User $user, Mission $mission): bool
    {
        return $mission->isParticipant($user);
    }
}