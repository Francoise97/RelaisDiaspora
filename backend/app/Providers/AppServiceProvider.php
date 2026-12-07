<?php

namespace App\Providers;

use App\Modules\Messaging\Models\Message;
use App\Modules\Missions\Models\Mission;
use App\Modules\Moderation\Models\Alerte;
use App\Modules\Moderation\Models\Litige;
use App\Modules\Payments\Models\Paiement;
use App\Modules\Requests\Models\Demande;
use App\Modules\Requests\Models\Offre;
use App\Policies\AlertePolicy;
use App\Policies\DemandePolicy;
use App\Policies\LitigePolicy;
use App\Policies\MessagePolicy;
use App\Policies\MissionPolicy;
use App\Policies\OffrePolicy;
use App\Policies\PaiementPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::policy(Demande::class, DemandePolicy::class);
        Gate::policy(Offre::class, OffrePolicy::class);
        Gate::policy(Mission::class, MissionPolicy::class);
        Gate::policy(Message::class, MessagePolicy::class);
        Gate::policy(Paiement::class, PaiementPolicy::class);
        Gate::policy(Alerte::class, AlertePolicy::class);
        Gate::policy(Litige::class, LitigePolicy::class);
    }
}
