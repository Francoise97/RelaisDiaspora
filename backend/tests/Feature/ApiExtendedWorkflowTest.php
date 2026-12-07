<?php

namespace Tests\Feature;

use App\Enums\StatutMission;
use App\Enums\StatutPaiement;
use App\Enums\TypeEcriture;
use App\Modules\Identity\Models\User;
use App\Modules\Messaging\Models\Message;
use App\Modules\Missions\Models\Mission;
use App\Modules\Payments\Models\Ecriture;
use App\Modules\Payments\Models\Paiement;
use App\Modules\Requests\Models\Demande;
use App\Modules\Requests\Models\Offre;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ApiExtendedWorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_mission_steps_require_escrow_and_delivery_code_and_protect_photo(): void
    {
        Storage::fake('local');
        [$client, $intervenant, $mission] = $this->createMission();
        $paiement = Paiement::create([
            'mission_id' => $mission->getKey(),
            'montant' => 12000,
            'statut_paiement' => StatutPaiement::AttenteFonds->value,
        ]);

        $this->actingAs($intervenant, 'sanctum')
            ->postJson("/api/v1/missions/{$mission->getKey()}/steps", [
                'type_etape' => 'en_cours',
            ])
            ->assertStatus(409);

        $paiement->update(['statut_paiement' => StatutPaiement::Sequestre->value]);

        $this->postJson("/api/v1/missions/{$mission->getKey()}/steps", [
            'type_etape' => 'en_cours',
        ])->assertCreated();

        $proof = $this->post("/api/v1/missions/{$mission->getKey()}/steps", [
            'type_etape' => 'preuve_deposee',
            'description' => 'Les achats sont terminés.',
            'photo' => UploadedFile::fake()->image('preuve.jpg'),
        ], ['Accept' => 'application/json'])->assertCreated();

        $photoId = $proof->json('data.photo_id');
        $this->assertNotNull($photoId);
        $this->assertDatabaseHas('fichiers', ['id' => $photoId, 'type_mime' => 'image/jpeg']);

        $this->postJson("/api/v1/missions/{$mission->getKey()}/steps", [
            'type_etape' => 'en_route',
        ])->assertCreated();
        $this->postJson("/api/v1/missions/{$mission->getKey()}/steps", [
            'type_etape' => 'livree',
        ])->assertCreated();

        $photoUrl = "/api/v1/missions/{$mission->getKey()}/steps/{$proof->json('data.id')}/photo";
        $this->actingAs(User::factory()->client()->create(), 'sanctum')
            ->get($photoUrl)
            ->assertForbidden();

        $this->actingAs($client, 'sanctum')
            ->get($photoUrl)
            ->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff');

        $this->postJson("/api/v1/missions/{$mission->getKey()}/confirm-delivery", [
            'code_remise' => 'BADCODE1',
        ])->assertUnprocessable();

        $this->postJson("/api/v1/missions/{$mission->getKey()}/confirm-delivery", [
            'code_remise' => $mission->code_remise,
        ])->assertOk()->assertJsonPath('data.statut_mission', StatutMission::Confirmee->value);
        $this->getJson("/api/v1/missions/{$mission->getKey()}")
            ->assertOk()
            ->assertJsonPath('data.code_remise', null);

        $this->assertDatabaseHas('demandes', [
            'id' => $mission->demande_id,
            'statut_demande' => 'terminee',
        ]);
    }

    public function test_signed_payment_webhook_is_idempotent_and_requires_both_confirmations(): void
    {
        [$client, $intervenant, $mission] = $this->createMission();

        $initiation = $this->actingAs($client, 'sanctum')
            ->postJson("/api/v1/missions/{$mission->getKey()}/payments")
            ->assertCreated()
            ->assertJsonPath('data.devise', 'XOF')
            ->json('data');

        $payload = [
            'event_id' => 'event-escrow-001',
            'payment_id' => $initiation['id'],
            'status' => 'success',
            'reference' => $initiation['reference_simulateur'],
        ];

        $this->postSignedWebhook($payload)->assertOk()
            ->assertJsonPath('data.statut_paiement', StatutPaiement::Sequestre->value);
        $this->postSignedWebhook($payload)->assertOk()
            ->assertJsonPath('data.duplicate', true);

        $this->assertSame(1, Ecriture::query()
            ->where('paiement_id', $initiation['id'])
            ->where('type_ecriture', TypeEcriture::Sequestre->value)
            ->count());

        $this->actingAs($intervenant, 'sanctum');
        foreach (['en_cours', 'preuve_deposee', 'en_route', 'livree'] as $step) {
            $this->postJson("/api/v1/missions/{$mission->getKey()}/steps", [
                'type_etape' => $step,
            ])->assertCreated();
        }

        $this->actingAs($client, 'sanctum')
            ->postJson("/api/v1/missions/{$mission->getKey()}/confirm-delivery", [
                'code_remise' => $mission->code_remise,
            ])->assertOk();

        $paymentId = $initiation['id'];
        $release = $this->postJson("/api/v1/payments/{$paymentId}/confirm", [
            'code_remise' => $mission->code_remise,
        ])->assertOk()->json('data');
        $this->assertMatchesRegularExpression('/^\d{6}$/', $release['code_confirmation']);

        $retry = $this->postJson("/api/v1/payments/{$paymentId}/confirm", [
            'code_remise' => $mission->code_remise,
        ])->assertOk()->assertJsonPath('idempotent', true)->json('data');
        $this->assertSame($release['code_confirmation'], $retry['code_confirmation']);

        $this->actingAs($intervenant, 'sanctum')
            ->postJson("/api/v1/payments/{$paymentId}/confirm", [
                'code_confirmation' => $release['code_confirmation'],
            ])
            ->assertOk()
            ->assertJsonPath('data.statut_paiement', StatutPaiement::Cloture->value);

        $this->assertDatabaseHas('paiements', [
            'id' => $paymentId,
            'statut_paiement' => StatutPaiement::Cloture->value,
        ]);
        $this->assertSame(2, Ecriture::query()->where('paiement_id', $paymentId)->count());
    }

    public function test_failed_payment_can_retry_but_a_late_old_webhook_is_ignored(): void
    {
        [$client, , $mission] = $this->createMission();
        $initial = $this->actingAs($client, 'sanctum')
            ->postJson("/api/v1/missions/{$mission->getKey()}/payments")
            ->assertCreated()
            ->json('data');

        $this->postSignedWebhook([
            'event_id' => 'event-failed-001',
            'payment_id' => $initial['id'],
            'status' => 'failure',
            'reference' => $initial['reference_simulateur'],
        ])->assertOk()->assertJsonPath('data.statut_paiement', StatutPaiement::Echec->value);

        $retry = $this->postJson("/api/v1/missions/{$mission->getKey()}/payments")
            ->assertOk()
            ->json('data');
        $this->assertNotSame($initial['reference_simulateur'], $retry['reference_simulateur']);

        $this->postSignedWebhook([
            'event_id' => 'event-late-001',
            'payment_id' => $initial['id'],
            'status' => 'success',
            'reference' => $initial['reference_simulateur'],
        ])->assertOk()->assertJsonPath('data.statut_paiement', StatutPaiement::AttenteFonds->value);

        $this->postSignedWebhook([
            'event_id' => 'event-success-retry',
            'payment_id' => $initial['id'],
            'status' => 'success',
            'reference' => $retry['reference_simulateur'],
        ])->assertOk()->assertJsonPath('data.statut_paiement', StatutPaiement::Sequestre->value);

        $this->assertSame(1, Ecriture::query()
            ->where('paiement_id', $initial['id'])
            ->where('type_ecriture', TypeEcriture::Sequestre->value)
            ->count());
    }

    public function test_chat_blocks_split_contacts_restricts_repeat_offenders_and_allows_prices(): void
    {
        [$client, $intervenant, $mission] = $this->createMission();
        $base = "/api/v1/missions/{$mission->getKey()}/messages";

        $this->actingAs($client, 'sanctum')
            ->postJson($base, ['contenu' => 'J’ai acheté 12 articles pour 25 000 FCFA.'])
            ->assertCreated();
        $this->postJson($base, ['contenu' => 'Mon numéro est 90 12'])->assertCreated();

        $blocked = $this->postJson($base, ['contenu' => '34 56'])
            ->assertUnprocessable()
            ->assertJsonMissingPath('data.contenu');
        $this->assertStringNotContainsString('90 12 34 56', $blocked->getContent());

        $this->postJson($base, ['contenu' => 'Mon WhatsApp est disponible'])
            ->assertUnprocessable();
        $this->postJson($base, ['contenu' => 'On continue hors de l’appli'])
            ->assertUnprocessable()
            ->assertJsonPath('compte_restreint', true);

        $this->assertDatabaseHas('utilisateur', [
            'id' => $client->getKey(),
            'statut_compte' => 'restreint',
        ]);
        $this->assertSame(3, Message::query()
            ->where('expediteur_id', $client->getKey())
            ->where('est_bloque', true)
            ->count());

        $history = $this->actingAs($intervenant, 'sanctum')->getJson($base)->assertOk();
        $this->assertStringNotContainsString('90 12 34 56', $history->getContent());
        $this->assertStringContainsString('25 000 FCFA', $history->getContent());
    }

    public function test_broadcast_auth_requires_a_mission_participant_api_token(): void
    {
        config([
            'broadcasting.default' => 'reverb',
            'broadcasting.connections.reverb.key' => 'test-app-key',
            'broadcasting.connections.reverb.secret' => 'test-app-secret',
            'broadcasting.connections.reverb.app_id' => 'test-app-id',
            'broadcasting.connections.reverb.options.host' => 'localhost',
            'broadcasting.connections.reverb.options.port' => 8080,
            'broadcasting.connections.reverb.options.scheme' => 'http',
            'broadcasting.connections.reverb.options.useTLS' => false,
        ]);
        require base_path('routes/channels.php');

        [$client, , $mission] = $this->createMission();
        $payload = [
            'channel_name' => "private-missions.{$mission->getKey()}",
            'socket_id' => '123.456',
        ];

        $this->actingAs($client, 'sanctum')
            ->postJson('/api/v1/broadcasting/auth', $payload)
            ->assertOk()
            ->assertJsonStructure(['auth']);

        $outsider = User::factory()->client()->create();
        $this->actingAs($outsider, 'sanctum')
            ->postJson('/api/v1/broadcasting/auth', $payload)
            ->assertForbidden();
    }

    public function test_moderator_can_resolve_a_dispute_and_only_staff_can_view_alerts(): void
    {
        [$client, , $mission] = $this->createMission();
        $paiement = Paiement::create([
            'mission_id' => $mission->getKey(),
            'montant' => 18000,
            'statut_paiement' => StatutPaiement::Sequestre->value,
        ]);

        $response = $this->actingAs($client, 'sanctum')
            ->postJson("/api/v1/missions/{$mission->getKey()}/disputes", [
                'motif' => 'La preuve ne correspond pas à la demande.',
            ])->assertCreated();
        $litigeId = $response->json('data.id');

        $this->actingAs($client, 'sanctum')
            ->getJson('/api/v1/moderation/alerts')
            ->assertForbidden();

        $responsable = User::factory()->responsable()->create();
        $this->actingAs($responsable, 'sanctum')
            ->getJson('/api/v1/moderation/alerts')
            ->assertOk()
            ->assertJsonPath('data.0.type_alerte', 'litige');

        $this->patchJson("/api/v1/moderation/disputes/{$litigeId}", [
            'decision' => 'remboursement',
            'commentaire' => 'Remboursement approuvé après examen.',
        ])->assertOk()->assertJsonPath('data.decision', 'remboursement');

        $this->assertDatabaseHas('paiements', [
            'id' => $paiement->getKey(),
            'statut_paiement' => StatutPaiement::Rembourse->value,
        ]);
        $this->assertDatabaseHas('ecritures', [
            'paiement_id' => $paiement->getKey(),
            'type_ecriture' => TypeEcriture::Remboursement->value,
            'montant' => 18000,
        ]);
    }

    private function createMission(): array
    {
        $client = User::factory()->client()->create();
        $intervenant = User::factory()->intervenant()->create();
        $demande = Demande::create([
            'client_id' => $client->getKey(),
            'type_demande' => 'course',
            'titre' => 'Course test',
            'lieu' => 'Lomé',
            'statut_demande' => 'attribuee',
        ]);
        $offre = Offre::create([
            'demande_id' => $demande->getKey(),
            'intervenant_id' => $intervenant->getKey(),
            'prix_propose' => 12000,
            'statut_offre' => 'acceptee',
        ]);
        $mission = Mission::create([
            'demande_id' => $demande->getKey(),
            'offre_id' => $offre->getKey(),
            'intervenant_id' => $intervenant->getKey(),
            'statut_mission' => StatutMission::Attribuee->value,
            'code_remise' => 'ABCD1234',
        ]);

        return [$client, $intervenant, $mission];
    }

    private function postSignedWebhook(array $payload)
    {
        $secret = 'test-webhook-secret';
        config(['services.relais_psp.webhook_secret' => $secret]);

        $body = json_encode($payload, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES);
        $timestamp = (string) now()->timestamp;
        $signature = 'sha256='.hash_hmac('sha256', $timestamp.'.'.$body, $secret);

        return $this->call('POST', '/api/v1/webhooks/psp', [], [], [], [
            'HTTP_ACCEPT' => 'application/json',
            'CONTENT_TYPE' => 'application/json',
            'HTTP_X_PSP_TIMESTAMP' => $timestamp,
            'HTTP_X_PSP_SIGNATURE' => $signature,
        ], $body);
    }
}
