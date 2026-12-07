<?php

// database/migrations/2024_01_01_000009_create_ecritures_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ecritures', function (Blueprint $table) {
            $table->id();
            $table->foreignId('paiement_id')->constrained('paiements')->cascadeOnDelete();
            $table->enum('type_ecriture', [
                'debit',
                'credit',
                'sequestre',
                'remboursement',
                'commission',
            ]);
            $table->integer('montant');
            $table->integer('solde_apres')->nullable();
            $table->timestamp('created_at')->useCurrent();

            // Pas de updated_at → journal immuable
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ecritures');
    }
};
