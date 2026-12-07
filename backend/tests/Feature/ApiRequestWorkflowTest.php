<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Enums\StatutCompte;
use App\Modules\Identity\Models\User;
use App\Modules\Requests\Models\Demande;
use App\Modules\Requests\Models\Offre;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ApiRequestWorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_returns_a_token_without_exposing_the_phone_number(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'email' => 'client@example.test',
            'mot_de_passe' => 'password123',
            'mot_de_passe_confirmation' => 'password123',
            'pseudo' => 'ClientTest',
            'role' => Role::Client->value,
            'telephone' => '90000000',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.pseudo', 'ClientTest')
            ->assertJsonPath('data.role', Role::Client->value)
            ->assertJsonMissingPath('data.telephone')
            ->assertJsonStructure(['token']);

        $this->assertDatabaseHas('utilisateur', [
            'email' => 'client@example.test',
            'statut_compte' => StatutCompte::Valide->value,
        ]);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'client@example.test',
            'mot_de_passe' => 'password123',
        ])->assertOk()->assertJsonStructure(['token']);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'client@example.test',
            'mot_de_passe' => 'incorrect',
        ])->assertUnauthorized();
    }

    public function test_client_can_publish_a_request_and_accept_one_intervenant_offer(): void
    {
        $client = User::factory()->client()->create();
        $intervenant = User::factory()->intervenant()->create();
        $autreIntervenant = User::factory()->intervenant()->create();

        $demandeResponse = $this->actingAs($client, 'sanctum')->postJson('/api/v1/requests', [
            'type_demande' => 'course',
            'titre' => 'Provisions du mois',
            'description' => 'Acheter des provisions',
            'budget_plafond' => 50000,
            'lieu' => 'Lomé',
        ]);

        $demandeResponse->assertCreated()
            ->assertJsonPath('data.statut_demande', 'publiee')
            ->assertJsonMissingPath('data.client.email');

        $demandeId = $demandeResponse->json('data.id');

        $this->actingAs($intervenant, 'sanctum')
            ->postJson("/api/v1/requests/{$demandeId}/offers", [
                'prix_propose' => 45000,
                'delai_propose' => now()->addDay()->toISOString(),
                'message' => 'Disponible demain.',
            ])
            ->assertCreated()
            ->assertJsonMissingPath('data.intervenant.email');

        $autreOffre = Offre::create([
            'demande_id' => $demandeId,
            'intervenant_id' => $autreIntervenant->getKey(),
            'prix_propose' => 47000,
            'statut_offre' => 'proposee',
        ]);

        $this->actingAs($client, 'sanctum')
            ->postJson("/api/v1/offers/{$autreOffre->getKey()}/accept")
            ->assertOk()
            ->assertJsonPath('data.statut_mission', 'attribuee')
            ->assertJsonStructure(['data' => ['mission_id', 'code_remise']]);

        $this->assertDatabaseHas('offres', [
            'id' => $autreOffre->getKey(),
            'statut_offre' => 'acceptee',
        ]);
        $this->assertDatabaseHas('missions', [
            'demande_id' => $demandeId,
            'offre_id' => $autreOffre->getKey(),
            'intervenant_id' => $autreIntervenant->getKey(),
            'statut_mission' => 'attribuee',
        ]);
        $this->assertDatabaseHas('demandes', [
            'id' => $demandeId,
            'statut_demande' => 'attribuee',
        ]);

        $this->assertSame(
            'refusee',
            Offre::query()->where('demande_id', $demandeId)
                ->whereKeyNot($autreOffre->getKey())
                ->value('statut_offre')
        );

        $this->actingAs($client, 'sanctum')
            ->postJson("/api/v1/offers/{$autreOffre->getKey()}/accept")
            ->assertForbidden();
    }

    public function test_unapproved_intervenant_cannot_submit_an_offer(): void
    {
        $client = User::factory()->client()->create();
        $intervenant = User::factory()->intervenant()->enAttente()->create();
        $demande = Demande::create([
            'client_id' => $client->getKey(),
            'type_demande' => 'service',
            'titre' => 'Réparation',
            'lieu' => 'Lomé',
            'statut_demande' => 'publiee',
        ]);

        $this->actingAs($intervenant, 'sanctum')
            ->postJson("/api/v1/requests/{$demande->getKey()}/offers", [
                'prix_propose' => 1000,
            ])
            ->assertForbidden();
    }

    public function test_house_address_is_visible_only_to_the_client_and_selected_intervenant(): void
    {
        $client = User::factory()->client()->create();
        $candidate = User::factory()->intervenant()->create();
        $otherCandidate = User::factory()->intervenant()->create();
        $demande = Demande::create([
            'client_id' => $client->getKey(),
            'type_demande' => 'maison',
            'titre' => 'Surveillance maison',
            'description' => 'Visites régulières.',
            'lieu' => 'Adresse exacte, Lomé',
            'donnees_specifiques' => ['access_details' => 'Détail confidentiel'],
            'statut_demande' => 'publiee',
        ]);

        $this->actingAs($candidate, 'sanctum')
            ->getJson("/api/v1/requests/{$demande->getKey()}")
            ->assertOk()
            ->assertJsonPath('data.lieu', null)
            ->assertJsonPath('data.donnees_specifiques', null);

        $this->actingAs($client, 'sanctum')
            ->getJson("/api/v1/requests/{$demande->getKey()}")
            ->assertOk()
            ->assertJsonPath('data.lieu', 'Adresse exacte, Lomé')
            ->assertJsonPath('data.donnees_specifiques.access_details', 'Détail confidentiel');

        $this->actingAs($candidate, 'sanctum')
            ->postJson("/api/v1/requests/{$demande->getKey()}/offers", [
                'prix_propose' => 1000,
            ])
            ->assertCreated();

        $offre = $demande->offres()->firstOrFail();
        $this->actingAs($client, 'sanctum')
            ->postJson("/api/v1/offers/{$offre->getKey()}/accept")
            ->assertOk();

        $this->actingAs($candidate, 'sanctum')
            ->getJson("/api/v1/requests/{$demande->getKey()}")
            ->assertOk()
            ->assertJsonPath('data.lieu', 'Adresse exacte, Lomé');

        $this->actingAs($otherCandidate, 'sanctum')
            ->getJson("/api/v1/requests/{$demande->getKey()}")
            ->assertForbidden();
    }

    public function test_profile_request_and_offer_texts_create_alerts_when_they_contain_contacts(): void
    {
        $this->postJson('/api/v1/auth/register', [
            'email' => 'profile@example.test',
            'mot_de_passe' => 'password123',
            'mot_de_passe_confirmation' => 'password123',
            'pseudo' => 'contact_me_90123456',
            'role' => Role::Client->value,
        ])->assertUnprocessable();

        $client = User::factory()->client()->create();
        $intervenant = User::factory()->intervenant()->create();
        $this->actingAs($client, 'sanctum')
            ->postJson('/api/v1/requests', [
                'type_demande' => 'course',
                'titre' => 'Courses de la semaine',
                'description' => 'Mon numéro est 90 12 34 56.',
                'lieu' => 'Lomé',
            ])->assertUnprocessable();

        $demande = Demande::create([
            'client_id' => $client->getKey(),
            'type_demande' => 'course',
            'titre' => 'Courses de la semaine',
            'lieu' => 'Lomé',
            'statut_demande' => 'publiee',
        ]);
        $this->actingAs($intervenant, 'sanctum')
            ->postJson("/api/v1/requests/{$demande->getKey()}/offers", [
                'prix_propose' => 1000,
                'message' => 'Écris-moi sur Telegram.',
            ])->assertUnprocessable();

        $this->assertDatabaseCount('demandes', 1);
        $this->assertDatabaseCount('offres', 0);
        $this->assertDatabaseCount('alertes', 3);
    }
}
