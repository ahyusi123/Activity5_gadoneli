<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\PostController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\V1\ProductController;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::apiResource('/post', PostController::class);
});

Route::get('categories/{category}', function ($category) {
    return response()->json(['id' => $category]);
})->name('categories.show');

Route::prefix('v1')->group(function () {
    Route::get('/products', [ProductController::class, 'index'])->name('products.index');
    Route::get('/products/queries', [ProductController::class, 'queries'])->name('products.queries');
    Route::get('/products/{product}', [ProductController::class, 'show'])->name('products.show');
});
