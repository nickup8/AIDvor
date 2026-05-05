<?php

use App\Http\Controllers\TrackController;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;

Route::get('/', [TrackController::class, 'index'])->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

require __DIR__.'/settings.php';
