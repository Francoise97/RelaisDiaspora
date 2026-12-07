<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('messages', function (Blueprint $table): void {
            $table->dropForeign(['expediteur_id']);
            $table->foreign('expediteur_id')
                ->references('id')
                ->on('utilisateur')
                ->cascadeOnDelete();
        });

        Schema::table('paiements', function (Blueprint $table): void {
            $table->string('reference_versement', 100)->nullable();
            $table->string('code_confirmation_hash')->nullable();
            $table->text('code_confirmation_encrypted')->nullable();
            $table->timestamp('confirmation_client_at')->nullable();
            $table->timestamp('confirmation_intervenant_at')->nullable();
        });

        Schema::create('psp_webhook_events', function (Blueprint $table): void {
            $table->id();
            $table->string('event_id', 100)->unique();
            $table->foreignId('paiement_id')->constrained('paiements')->cascadeOnDelete();
            $table->string('type', 30);
            $table->string('payload_hash', 64);
            $table->timestamp('processed_at');
            $table->timestamps();

            $table->index(['paiement_id', 'type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('psp_webhook_events');

        Schema::table('paiements', function (Blueprint $table): void {
            $table->dropColumn([
                'reference_versement',
                'code_confirmation_hash',
                'code_confirmation_encrypted',
                'confirmation_client_at',
                'confirmation_intervenant_at',
            ]);
        });

        Schema::table('messages', function (Blueprint $table): void {
            $table->dropForeign(['expediteur_id']);
            $table->foreign('expediteur_id')
                ->references('id')
                ->on('users')
                ->cascadeOnDelete();
        });
    }
};
