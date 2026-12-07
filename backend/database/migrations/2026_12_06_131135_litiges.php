<?php

// database/migrations/2024_01_01_000011_create_litiges_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('litiges', function (Blueprint $table) {
            $table->id();
            $table->foreignId('mission_id')->constrained('missions')->cascadeOnDelete();
            $table->foreignId('paiement_id')->nullable()->constrained('paiements')->nullOnDelete();
            $table->text('motif');
            $table->enum('decision', ['remboursement', 'versement', 'autre'])->nullable();
            $table->foreignId('responsable_id')->nullable()->constrained('utilisateur')->nullOnDelete();
            $table->text('commentaire')->nullable();
            $table->timestamp('resolu_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('litiges');
    }
};
