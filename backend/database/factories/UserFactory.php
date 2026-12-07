<?php

// database/factories/UserFactory.php

namespace Database\Factories;

use App\Enums\Role;
use App\Enums\StatutCompte;
use App\Modules\Identity\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;

class UserFactory extends Factory
{
    protected $model = User::class;

    public function definition(): array
    {
        return [
            'email' => fake()->unique()->safeEmail(),
            'password' => Hash::make('password'),
            'pseudo' => fake()->unique()->userName(),
            'role' => Role::Client,
            'statut_compte' => StatutCompte::Valide,
            'telephone' => fake()->phoneNumber(),
        ];
    }

    public function client(): static
    {
        return $this->state(fn () => [
            'role' => Role::Client,
            'statut_compte' => StatutCompte::Valide,
        ]);
    }

    public function intervenant(): static
    {
        return $this->state(fn () => [
            'role' => Role::Intervenant,
            'statut_compte' => StatutCompte::Valide,
        ]);
    }

    public function responsable(): static
    {
        return $this->state(fn () => [
            'role' => Role::Responsable,
            'statut_compte' => StatutCompte::Valide,
        ]);
    }

    public function admin(): static
    {
        return $this->state(fn () => [
            'role' => Role::Admin,
            'statut_compte' => StatutCompte::Valide,
        ]);
    }

    public function enAttente(): static
    {
        return $this->state(fn () => [
            'statut_compte' => StatutCompte::EnAttente,
        ]);
    }
}
