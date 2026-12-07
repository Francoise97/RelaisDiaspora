<?php

// database/migrations/2024_01_01_000005_create_missions_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('missions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('demande_id')->unique()->constrained('demandes')->cascadeOnDelete();
            $table->foreignId('offre_id')->unique()->constrained('offres')->cascadeOnDelete();
            $table->foreignId('intervenant_id')->constrained('utilisateur')->cascadeOnDelete();
            $table->enum('statut_mission', [
                'attribuee',
                'en_cours',
                'preuve_deposee',
                'en_route',
                'livree',
                'confirmee',
                'annulee',
            ])->default('attribuee');
            $table->string('code_remise', 8)->unique();
            $table->timestamp('date_debut')->nullable();
            $table->timestamp('date_cloture')->nullable();
            $table->timestamps();

            $table->index('statut_mission');
            $table->index('code_remise');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('missions');
    }
};
