<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Premio;
use App\Models\Sorteo;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PremioController extends Controller
{
    public function index()
    {
        $rankingPuntos = Cliente::where('estado_cuenta', 'activo')
            ->withSum(['movimientos as monto_mes' => function ($q) {
                $q->whereMonth('fecha_movimiento', now()->month)
                  ->whereYear('fecha_movimiento', now()->year);
            }], 'monto')
            ->get()
            ->map(function ($c) {
                $c->puntos = (int) floor(($c->monto_mes ?? 0) / 10);
                return $c;
            })
            ->sortByDesc('puntos')
            ->values();

        return Inertia::render('Premios/Index', [
            'premios' => Premio::with(['cliente', 'sorteo', 'entregador'])->orderByDesc('id')->get(),
            'sorteos' => Sorteo::with(['premios.cliente', 'ejecutor'])->orderByDesc('id')->get(),
            'clientesActivos' => $rankingPuntos,
        ]);
    }

    public function storePremio(Request $request)
    {
        $data = $request->validate([
            'cliente_id' => 'required|exists:clientes,id',
            'sorteo_id' => 'nullable|exists:sorteos,id',
            'nombre_premio' => 'required|string|max:150',
            'descripcion' => 'nullable|string',
        ]);

        Premio::create([...$data, 'estado' => 'pendiente']);

        return back()->with('success', 'Ganador y premio registrados.');
    }

    public function entregarPremio(Request $request, Premio $premio)
    {
        $request->validate([
            'foto_entrega' => 'required|image|max:8192',
            'fecha_entrega' => 'required|date',
        ]);

        $path = $request->file('foto_entrega')->store('entregas_premios', 'public');

        $premio->update([
            'estado' => 'entregado',
            'fecha_entrega' => $request->fecha_entrega,
            'foto_entrega_path' => $path,
            'entregado_por' => $request->user()->id,
        ]);

        return back()->with('success', 'Entrega confirmada con fotografía adjunta.');
    }

    public function ejecutarSorteo(Request $request)
    {
        $data = $request->validate([
            'titulo' => 'required|string|max:150',
            'mes_periodo' => 'required|string|max:20',
            'nombre_premio' => 'required|string|max:150',
            'reglas_participacion' => 'nullable|string',
        ]);

        $elegibles = Cliente::where('estado_cuenta', 'activo')->get();

        if ($elegibles->isEmpty()) {
            return back()->withErrors(['titulo' => 'No hay clientes activos elegibles para realizar el sorteo.']);
        }

        $ganador = $elegibles->random();

        $sorteo = Sorteo::create([
            'titulo' => $data['titulo'],
            'mes_periodo' => $data['mes_periodo'],
            'reglas_participacion' => $data['reglas_participacion'] ?? 'Sorteo aleatorio entre cuentas activas verificadas +18.',
            'total_participantes' => $elegibles->count(),
            'estado' => 'realizado',
            'fecha_sorteo' => now(),
            'ejecutado_por' => $request->user()->id,
        ]);

        Premio::create([
            'sorteo_id' => $sorteo->id,
            'cliente_id' => $ganador->id,
            'nombre_premio' => $data['nombre_premio'],
            'estado' => 'pendiente',
        ]);

        return back()->with('success', "Sorteo ejecutado. Ganador: {$ganador->nombre_completo} ({$ganador->codigo_usuario}).");
    }
}