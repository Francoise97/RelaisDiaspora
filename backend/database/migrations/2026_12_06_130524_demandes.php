<?php

// database/migrations/2024_01_01_000003_create_demandes_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('demandes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained('utilisateur')->cascadeOnDelete();
            $table->enum('type_demande', ['course', 'service', 'maison', 'construction']);
            $table->string('titre', 200);
            $table->text('description')->nullable();
            $table->unsignedInteger('budget_plafond')->nullable(); // FCFA
            $table->text('lieu');
            $table->timestamp('delai_souhaite')->nullable();
            $table->enum('statut_demande', [
                'publiee',
                'en_attente_offres',
                'attribuee',
                'en_cours',
                'terminee',
                'annulee',
            ])->default('publiee');
            $table->jsonb('donnees_specifiques')->nullable();
            $table->timestamps();

            $table->index(['client_id', 'statut_demande']);
            $table->index('type_demande');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('demandes');
    }
};
