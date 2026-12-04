<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\MissionController;
use App\Http\Controllers\Api\ModerationController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\RequestController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        Route::get('/requests', [RequestController::class, 'index']);
        Route::post('/requests', [RequestController::class, 'store']);
        Route::get('/requests/{request}', [RequestController::class, 'show']);
        Route::post('/requests/{request}/offers', [RequestController::class, 'offer']);

        Route::post('/offers/{offer}/accept', [MissionController::class, 'accept']);
        Route::post('/missions/{mission}/steps', [MissionController::class, 'addStep']);
        Route::get('/missions/{mission}/messages', [MissionController::class, 'messages']);
        Route::post('/missions/{mission}/messages', [MissionController::class, 'sendMessage']);
        Route::post('/missions/{mission}/call-token', [MissionController::class, 'callToken']);

        Route::post('/payments', [PaymentController::class, 'store']);
        Route::post('/payments/{payment}/confirm', [PaymentController::class, 'confirm']);

        Route::get('/back-office/alerts', [ModerationController::class, 'alerts']);
        Route::post('/back-office/alerts/{alert}/decide', [ModerationController::class, 'decide']);
        Route::post('/back-office/intervenants/{user}/validate', [ModerationController::class, 'validateIntervenant']);
    });

    Route::post('/webhooks/psp', [PaymentController::class, 'webhook']);
});
