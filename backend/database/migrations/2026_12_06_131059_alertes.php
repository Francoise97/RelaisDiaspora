<?php

// database/migrations/2024_01_01_000010_create_alertes_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('alertes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('utilisateur_id')->nullable()->constrained('utilisateur')->nullOnDelete();
            $table->foreignId('message_id')->nullable()->constrained('messages')->nullOnDelete();
            $table->foreignId('mission_id')->nullable()->constrained('missions')->nullOnDelete();
            $table->string('type_alerte', 50);
            $table->enum('niveau', ['info', 'warning', 'critique'])->default('info');
            $table->enum('statut', ['ouverte', 'traitee', 'ignoree'])->default('ouverte');
            $table->timestamp('traite_at')->nullable();
            $table->timestamps();

            $table->index(['statut', 'type_alerte']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('alertes');
    }
};
