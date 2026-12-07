<?php

// database/seeders/DatabaseSeeder.php

namespace Database\Seeders;

use App\Enums\Role;
use App\Enums\StatutCompte;
use App\Modules\Identity\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ========================================
        // COMPTES DE DÉMONSTRATION
        // ========================================

        // 1. Administrateur
        User::create([
            'email' => 'admin@relais-diaspora.test',
            'password' => Hash::make('password'),
            'pseudo' => 'AdminRelais',
            'role' => Role::Admin,
            'statut_compte' => StatutCompte::Valide,
            'telephone' => '90000001',
        ]);

        // 2. Responsable (modération)
        User::create([
            'email' => 'responsable@relais-diaspora.test',
            'password' => Hash::make('password'),
            'pseudo' => 'ResponsableModeration',
            'role' => Role::Responsable,
            'statut_compte' => StatutCompte::Valide,
            'telephone' => '90000002',
        ]);

        // 3. Client (Akouvi - diaspora)
        User::create([
            'email' => 'akouvi@relais-diaspora.test',
            'password' => Hash::make('password'),
            'pseudo' => 'AkouviMontreal',
            'role' => Role::Client,
            'statut_compte' => StatutCompte::Valide,
            'telephone' => '90000003',
        ]);

        // 4. Intervenant (Koffi - livreur)
        User::create([
            'email' => 'koffi@relais-diaspora.test',
            'password' => Hash::make('password'),
            'pseudo' => 'KoffiLivreur',
            'role' => Role::Intervenant,
            'statut_compte' => StatutCompte::Valide,
            'telephone' => '90000004',
        ]);

        // 5. Autre intervenant (gardien)
        User::create([
            'email' => 'gardien@relais-diaspora.test',
            'password' => Hash::make('password'),
            'pseudo' => 'GardienMaison',
            'role' => Role::Intervenant,
            'statut_compte' => StatutCompte::Valide,
            'telephone' => '90000005',
        ]);

        // 6. Intervenant en attente de validation
        User::create([
            'email' => 'enattente@relais-diaspora.test',
            'password' => Hash::make('password'),
            'pseudo' => 'IntervenantAttente',
            'role' => Role::Intervenant,
            'statut_compte' => StatutCompte::EnAttente,
            'telephone' => '90000006',
        ]);

        $this->command->info('✅ Comptes de démonstration créés avec succès !');
        $this->command->table(
            ['Rôle', 'Email', 'Mot de passe', 'Pseudo'],
            [
                ['Admin', 'admin@relais-diaspora.test', 'password', 'AdminRelais'],
                ['Responsable', 'responsable@relais-diaspora.test', 'password', 'ResponsableModeration'],
                ['Client', 'akouvi@relais-diaspora.test', 'password', 'AkouviMontreal'],
                ['Intervenant', 'koffi@relais-diaspora.test', 'password', 'KoffiLivreur'],
                ['Intervenant', 'gardien@relais-diaspora.test', 'password', 'GardienMaison'],
                ['En attente', 'enattente@relais-diaspora.test', 'password', 'IntervenantAttente'],
            ]
        );
    }
}
