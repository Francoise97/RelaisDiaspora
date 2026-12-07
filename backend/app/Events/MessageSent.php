<?php

namespace App\Events;

use App\Modules\Messaging\Models\Message;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class MessageSent implements ShouldBroadcast
{
    use Dispatchable;
    use InteractsWithSockets;
    use SerializesModels;

    public function __construct(public Message $message) {}

    public function broadcastOn(): array
    {
        return [new PrivateChannel('missions.'.$this->message->mission_id)];
    }

    public function broadcastAs(): string
    {
        return 'message.sent';
    }

    public function broadcastWith(): array
    {
        $this->message->loadMissing('expediteur:id,pseudo');

        return [
            'id' => $this->message->getKey(),
            'mission_id' => $this->message->mission_id,
            'contenu' => $this->message->contenu_filtre,
            'created_at' => $this->message->created_at?->toISOString(),
            'expediteur' => [
                'id' => $this->message->expediteur->getKey(),
                'pseudo' => $this->message->expediteur->pseudo,
            ],
        ];
    }
}
