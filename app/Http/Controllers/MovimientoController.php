<?php

namespace App\Http\Controllers;

use App\Exports\MovimientosExport;
use App\Models\AuditoriaMovimiento;
use App\Models\Cliente;
use App\Models\Movimiento;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;

class MovimientoController extends Controller
{
    public function index(Request $request)
    {
        $movimientos = Movimiento::with(['cliente', 'registrador', 'auditorias.usuario'])
            ->when($request->desde, fn($q, $d) => $q->whereDate('fecha_movimiento', '>=', $d))
            ->when($request->hasta, fn($q, $h) => $q->whereDate('fecha_movimiento', '<=', $h))
            ->when($request->tipo, fn($q, $t) => $q->where('tipo', $t))
            ->orderByDesc('fecha_movimiento')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Movimientos/Index', [
            'movimientos' => $movimientos,
            'clientes' => Cliente::where('estado_cuenta', 'activo')->select('id', 'codigo_usuario', 'nombre_completo')->get(),
            'filters' => $request->only(['desde', 'hasta', 'tipo']),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'cliente_id' => 'required|exists:clientes,id',
            'tipo' => 'required|in:recarga,retiro,ajuste_autorizado',
            'monto' => 'required|numeric|min:1',
            'referencia_externa' => 'nullable|string|max:100',
            'descripcion' => 'nullable|string|max:255',
        ]);

        $cliente = Cliente::findOrFail($data['cliente_id']);

        if ($cliente->estado_cuenta === 'autoexcluido') {
            return back()->withErrors(['cliente_id' => 'Bloqueado por Juego Responsable: El cliente tiene autoexclusión activa.']);
        }

        DB::transaction(function () use ($data, $cliente, $request) {
            $mov = Movimiento::create([
                ...$data,
                'registrado_por' => $request->user()->id,
                'fecha_movimiento' => now(),
            ]);

            if ($data['tipo'] === 'retiro') {
                $cliente->decrement('saldo_referencial', $data['monto']);
            } else {
                $cliente->increment('saldo_referencial', $data['monto']);
            }

            AuditoriaMovimiento::create([
                'movimiento_id' => $mov->id,
                'usuario_id' => $request->user()->id,
                'accion' => 'creacion',
                'valores_anteriores' => null,
                'valores_nuevos' => $mov->only(['tipo', 'monto', 'referencia_externa', 'descripcion']),
                'motivo_obligatorio' => 'Registro inicial autorizado',
                'ip_origen' => $request->ip(),
            ]);
        });

        return back()->with('success', 'Movimiento registrado con traza de auditoría.');
    }

    public function update(Request $request, Movimiento $movimiento)
    {
        if ($request->user()->rol !== 'admin') {
            abort(403, 'Solo un Administrador puede modificar registros auditados.');
        }

        $data = $request->validate([
            'monto' => 'required|numeric|min:1',
            'descripcion' => 'nullable|string|max:255',
            'motivo_obligatorio' => 'required|string|min:10',
        ]);

        DB::transaction(function () use ($data, $movimiento, $request) {
            $anteriores = $movimiento->only(['monto', 'descripcion']);

            $movimiento->update([
                'monto' => $data['monto'],
                'descripcion' => $data['descripcion'],
            ]);

            AuditoriaMovimiento::create([
                'movimiento_id' => $movimiento->id,
                'usuario_id' => $request->user()->id,
                'accion' => 'modificacion',
                'valores_anteriores' => $anteriores,
                'valores_nuevos' => $movimiento->only(['monto', 'descripcion']),
                'motivo_obligatorio' => $data['motivo_obligatorio'],
                'ip_origen' => $request->ip(),
            ]);
        });

        return back()->with('success', 'Registro modificado y registrado en auditoría.');
    }

    public function export(Request $request)
    {
        return Excel::download(
            new MovimientosExport($request->desde, $request->hasta, $request->tipo),
            'metabet_movimientos_' . now()->format('Ymd_His') . '.xlsx'
        );
    }
}