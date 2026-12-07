<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Mission;
use App\Models\Payment;
use App\Models\PaymentEvent;
use App\Services\PaymentStateMachine;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use RuntimeException;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
    public function store(Request $http, PaymentStateMachine $machine)
    {
        $data = $http->validate([
            'mission_id' => ['required', 'integer', 'exists:missions,id'],
            'amount' => ['required', 'integer', 'min:1'],
        ]);
        $mission = Mission::findOrFail($data['mission_id']);
        abort_unless($http->user()->id === $mission->client_id, 403);

        $payment = Payment::where('idempotency_key', (string) $http->header('Idempotency-Key'))->first();
        if ($http->header('Idempotency-Key') && $payment) {
            return response()->json(['data' => $payment]);
        }

        $payment = DB::transaction(function () use ($data, $mission, $http, $machine) {
            $payment = Payment::create([
                'reference' => 'RD-' . strtoupper(Str::random(10)),
                'mission_id' => $mission->id,
                'client_id' => $mission->client_id,
                'intervenant_id' => $mission->intervenant_id,
                'amount' => $data['amount'],
                'currency' => 'XOF',
                'status' => 'initie',
                'idempotency_key' => (string) ($http->header('Idempotency-Key') ?: Str::uuid()),
            ]);
            return $machine->transition($payment, 'attente_fonds', $http->user()->id, ['action' => 'initie']);
        });
        return response()->json(['data' => $payment], 201);
    }

    public function confirm(Request $http, Payment $payment, PaymentStateMachine $machine)
    {
        $data = $http->validate([
            'otp' => ['required', 'string', 'size:6'],
            'actor' => ['required', 'in:client,intervenant,responsable'],
        ]);
        abort_unless($data['otp'] === '123456', 422);

        try {
            if ($data['actor'] === 'intervenant' && $payment->status === 'attente_fonds') {
                $payment = $machine->transition($payment, 'sequestre', $http->user()->id, ['simulator' => 'success']);
            } elseif ($data['actor'] === 'client' && $payment->status === 'sequestre') {
                $payment = $machine->transition($payment, 'versement_envoye', $http->user()->id, ['delivery_confirmation' => true]);
                $payment = $machine->transition($payment, 'attente_confirmation', $http->user()->id);
            } elseif ($data['actor'] === 'intervenant' && $payment->status === 'attente_confirmation') {
                $payment = $machine->transition($payment, 'cloture', $http->user()->id, ['intervenant_confirmed' => true]);
            } elseif ($data['actor'] === 'responsable') {
                $target = $http->input('decision') === 'rembourse' ? 'rembourse' : 'cloture';
                $payment = $machine->transition($payment, $target, $http->user()->id, ['responsable_decision' => true]);
            } else {
                throw new RuntimeException('Étape ou acteur non autorisé.');
            }
        } catch (RuntimeException $exception) {
            return response()->json(['message' => $exception->getMessage()], 422);
        }
        return response()->json(['data' => $payment]);
    }

    public function webhook(Request $request, PaymentStateMachine $machine)
    {
        $signature = $request->header('X-PSP-Signature');
        $timestamp = $request->header('X-PSP-Timestamp');
        $secret = env('PSP_WEBHOOK_SECRET', 'dev-webhook-secret');
        $expected = hash_hmac('sha256', $timestamp . '.' . $request->getContent(), $secret);
        if (!$signature || !hash_equals($expected, $signature)) {
            return response()->json(['message' => 'Signature invalide'], 401);
        }
        if (!$timestamp || abs(now()->getTimestamp() - (int) $timestamp) > 300) {
            return response()->json(['message' => 'Horodatage invalide'], 401);
        }
        $data = $request->validate([
            'reference' => ['required', 'string'],
            'status' => ['required', 'in:success,failure,delayed,replay'],
        ]);
        $payment = Payment::where('reference', $data['reference'])->firstOrFail();

        if (PaymentEvent::where('payment_id', $payment->id)->whereJsonContains('metadata', ['webhook_status' => $data['status']])->exists()) {
            return response()->json(['data' => $payment, 'idempotent' => true]);
        }
        if ($data['status'] === 'success' && $payment->status === 'attente_fonds') {
            $payment = $machine->transition($payment, 'sequestre', null, ['webhook_status' => 'success']);
        } elseif ($data['status'] === 'failure' && $payment->status === 'attente_fonds') {
            $payment = $machine->transition($payment, 'echec', null, ['webhook_status' => 'failure']);
        }
        return response()->json(['data' => $payment]);
    }
}
