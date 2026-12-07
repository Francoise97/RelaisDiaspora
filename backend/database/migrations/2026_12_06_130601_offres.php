<?php

// database/migrations/2024_01_01_000004_create_offres_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('offres', function (Blueprint $table) {
            $table->id();
            $table->foreignId('demande_id')->constrained('demandes')->cascadeOnDelete();
            $table->foreignId('intervenant_id')->constrained('utilisateur')->cascadeOnDelete();
            $table->unsignedInteger('prix_propose'); // FCFA
            $table->timestamp('delai_propose')->nullable();
            $table->text('message')->nullable();
            $table->enum('statut_offre', ['proposee', 'acceptee', 'refusee', 'expiree'])->default('proposee');
            $table->timestamps();

            $table->unique(['demande_id', 'intervenant_id']);
            $table->index('statut_offre');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('offres');
    }
};
