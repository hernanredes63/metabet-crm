<?php

use App\Http\Controllers\ClienteController;
use App\Http\Controllers\ComunicacionController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\MovimientoController;
use App\Http\Controllers\PremioController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SeguridadController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => redirect()->route('login'));

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Clientes
    Route::get('/clientes', [ClienteController::class, 'index'])->name('clientes.index');
    Route::post('/clientes', [ClienteController::class, 'store'])->name('clientes.store');
    Route::get('/clientes/{cliente}', [ClienteController::class, 'show'])->name('clientes.show');
    Route::put('/clientes/{cliente}', [ClienteController::class, 'update'])->name('clientes.update');

    // Historial, Auditoría y Excel
    Route::get('/movimientos', [MovimientoController::class, 'index'])->name('movimientos.index');
    Route::post('/movimientos', [MovimientoController::class, 'store'])->name('movimientos.store');
    Route::put('/movimientos/{movimiento}', [MovimientoController::class, 'update'])->name('movimientos.update');
    Route::get('/movimientos/exportar', [MovimientoController::class, 'export'])->name('movimientos.export');

    // Premios y Sorteos
    Route::get('/premios', [PremioController::class, 'index'])->name('premios.index');
    Route::post('/premios', [PremioController::class, 'storePremio'])->name('premios.store');
    Route::post('/premios/{premio}/entregar', [PremioController::class, 'entregarPremio'])->name('premios.entregar');
    Route::post('/sorteos/ejecutar', [PremioController::class, 'ejecutarSorteo'])->name('sorteos.ejecutar');

    // Comunicaciones
    Route::get('/comunicaciones', [ComunicacionController::class, 'index'])->name('comunicaciones.index');
    Route::post('/comunicaciones', [ComunicacionController::class, 'store'])->name('comunicaciones.store');
    Route::post('/comunicaciones/excluir/{cliente}', [ComunicacionController::class, 'excluirInmediato'])->name('comunicaciones.excluir');


    // Seguridad y Auditoría
    Route::get('/seguridad', [SeguridadController::class, 'index'])->name('seguridad.index');
    Route::post('/seguridad/usuarios', [SeguridadController::class, 'storeUser'])->name('seguridad.usuarios.store');
    Route::patch('/seguridad/usuarios/{user}/toggle', [SeguridadController::class, 'toggleUser'])->name('seguridad.usuarios.toggle');



    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';