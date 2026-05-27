<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\PermissionController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('api')->group(function (): void {
    Route::get('/csrf-token', fn () => ['csrf_token' => csrf_token()]);

    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);

    Route::middleware('auth')->group(function (): void {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);

        Route::apiResource('users', UserController::class)->middleware('permission:manage_users');
        Route::apiResource('roles', RoleController::class)->middleware('permission:manage_roles');
        Route::apiResource('permissions', PermissionController::class)->middleware('permission:manage_permissions');
    });
});
