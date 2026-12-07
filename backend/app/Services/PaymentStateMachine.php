<?php

namespace App\Services;

use App\Models\Payment;
use App\Models\PaymentEvent;
use RuntimeException;

final class PaymentStateMachine
{
    public const TRANSITIONS = [
        'initie' => ['attente_fonds'],
        'attente_fonds' => ['sequestre', 'echec'],
        'sequestre' => ['versement_envoye', 'contestation'],
        'versement_envoye' => ['attente_confirmation', 'echec'],
        'attente_confirmation' => ['cloture', 'litige'],
        'cloture' => [],
        'echec' => [],
        'contestation' => ['cloture', 'rembourse'],
        'litige' => ['cloture', 'rembourse'],
        'rembourse' => [],
    ];

    public function transition(Payment $payment, string $to, ?int $actorId = null, array $metadata = []): Payment
    {
        $allowed = self::TRANSITIONS[$payment->status] ?? [];
        if (!in_array($to, $allowed, true)) {
            throw new RuntimeException("Transition de paiement non autorisée : {$payment->status} -> {$to}");
        }

        $from = $payment->status;
        $payment->status = $to;
        $payment->save();

        PaymentEvent::create([
            'payment_id' => $payment->id,
            'from_status' => $from,
            'to_status' => $to,
            'metadata' => $metadata,
            'actor_id' => $actorId,
        ]);

        return $payment->fresh();
    }
}
