<?php

// database/migrations/2024_01_01_000002_create_users_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('utilisateur', function (Blueprint $table) {
            $table->id();
            $table->string('email')->unique();
            $table->string('password');
            $table->string('pseudo', 50)->unique();
            $table->enum('role', ['client', 'intervenant', 'responsable', 'admin'])->default('client');
            $table->enum('statut_compte', ['en_attente', 'valide', 'restreint', 'bloque'])->default('en_attente');
            $table->string('telephone', 20)->nullable();
            $table->foreignId('piece_identite_id')->nullable()->constrained('fichiers')->nullOnDelete();
            $table->timestamp('email_verified_at')->nullable();
            $table->rememberToken();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('utilisateur');
    }
};
