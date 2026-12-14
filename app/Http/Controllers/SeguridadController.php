<?php

namespace App\Http\Controllers;

use App\Models\AuditoriaMovimiento;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class SeguridadController extends Controller
{
    public function index(Request $request)
    {
        if ($request->user()->rol !== 'admin') {
            abort(403, 'Acceso exclusivo para Administradores.');
        }

        return Inertia::render('Seguridad/Index', [
            'usuarios' => User::select('id', 'name', 'email', 'rol', 'activo', 'created_at')
                ->orderBy('id')
                ->get(),
            'auditorias' => AuditoriaMovimiento::with(['usuario', 'movimiento.cliente'])
                ->orderByDesc('created_at')
                ->limit(50)
                ->get(),
        ]);
    }

    public function storeUser(Request $request)
    {
        if ($request->user()->rol !== 'admin') {
            abort(403);
        }

        $data = $request->validate([
            'name' => 'required|string|max:120',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
            'rol' => 'required|in:admin,operador',
        ]);

        User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'rol' => $data['rol'],
            'activo' => true,
        ]);

        return back()->with('success', "Usuario {$data['name']} ({$data['rol']}) creado correctamente.");
    }

    public function toggleUser(Request $request, User $user)
    {
        if ($request->user()->rol !== 'admin') {
            abort(403);
        }

        if ($user->id === $request->user()->id) {
            return back()->withErrors(['user' => 'No puedes desactivar tu propia cuenta de Administrador.']);
        }

        $user->update(['activo' => !$user->activo]);

        return back()->with('success', "Estado de acceso actualizado para {$user->name}.");
    }
}