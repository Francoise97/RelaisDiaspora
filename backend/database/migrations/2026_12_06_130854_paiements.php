<?php

// database/migrations/2024_01_01_000008_create_paiements_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('paiements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('mission_id')->unique()->constrained('missions')->cascadeOnDelete();
            $table->unsignedInteger('montant'); // FCFA
            $table->enum('statut_paiement', [
                'initie',
                'attente_fonds',
                'sequestre',
                'versement_envoye',
                'attente_confirmation',
                'cloture',
                'litige',
                'echec',
                'rembourse',
            ])->default('initie');
            $table->string('reference_externe', 100)->nullable();
            $table->timestamps();

            $table->index('statut_paiement');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('paiements');
    }
};
