<?php

// database/migrations/2024_01_01_000001_create_fichiers_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fichiers', function (Blueprint $table) {
            $table->id();
            $table->string('nom_original')->nullable();
            $table->string('chemin');
            $table->string('type_mime', 100)->nullable();
            $table->unsignedInteger('taille')->nullable();
            $table->string('hash_sha256', 64)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fichiers');
    }
};
