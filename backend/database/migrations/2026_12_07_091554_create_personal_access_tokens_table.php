<?php

use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        // La table personal_access_tokens existe déjà.
    }

    public function down(): void
    {
        // Ne pas supprimer la table créée par la migration précédente.
    }
};
