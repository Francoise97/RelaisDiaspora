<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\DemandeController;
use App\Http\Controllers\Api\V1\OffreController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:6,1');
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:6,1');

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);

        Route::get('/requests', [DemandeController::class, 'index']);
        Route::post('/requests', [DemandeController::class, 'store']);
        Route::get('/requests/{demande}', [DemandeController::class, 'show']);
        Route::post('/requests/{demande}/offers', [OffreController::class, 'store']);
        Route::post('/offers/{offre}/accept', [OffreController::class, 'accept']);
    });
});
