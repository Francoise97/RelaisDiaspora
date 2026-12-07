<?php

use App\Http\Controllers\Api\V1\AlerteController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\DemandeController;
use App\Http\Controllers\Api\V1\LitigeController;
use App\Http\Controllers\Api\V1\MessageController;
use App\Http\Controllers\Api\V1\MissionController;
use App\Http\Controllers\Api\V1\OffreController;
use App\Http\Controllers\Api\V1\PaiementController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:6,1');
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:6,1');
    Route::post('/webhooks/psp', [PaiementController::class, 'webhook'])->middleware('throttle:30,1');

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);

        Route::get('/requests', [DemandeController::class, 'index']);
        Route::post('/requests', [DemandeController::class, 'store']);
        Route::get('/requests/{demande}', [DemandeController::class, 'show']);
        Route::post('/requests/{demande}/offers', [OffreController::class, 'store']);
        Route::post('/offers/{offre}/accept', [OffreController::class, 'accept']);

        Route::get('/missions/{mission}', [MissionController::class, 'show']);
        Route::post('/missions/{mission}/steps', [MissionController::class, 'storeStep']);
        Route::get('/missions/{mission}/steps/{etape}/photo', [MissionController::class, 'showPhoto'])
            ->name('api.v1.missions.steps.photo');
        Route::post('/missions/{mission}/confirm-delivery', [MissionController::class, 'confirmDelivery']);
        Route::post('/missions/{mission}/payments', [PaiementController::class, 'initiate']);
        Route::post('/payments/{paiement}/confirm', [PaiementController::class, 'confirm']);

        Route::get('/missions/{mission}/messages', [MessageController::class, 'index']);
        Route::post('/missions/{mission}/messages', [MessageController::class, 'store'])
            ->middleware('throttle:30,1');

        Route::post('/missions/{mission}/disputes', [LitigeController::class, 'store']);
        Route::get('/moderation/alerts', [AlerteController::class, 'index']);
        Route::patch('/moderation/alerts/{alerte}', [AlerteController::class, 'update']);
        Route::get('/moderation/disputes', [LitigeController::class, 'index']);
        Route::patch('/moderation/disputes/{litige}', [LitigeController::class, 'resolve']);
    });
});
