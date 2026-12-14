<?php

namespace App\Http\Controllers;

use App\Models\AuditoriaMovimiento;
use App\Models\Cliente;
use App\Models\Movimiento;
use App\Models\Premio;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $kpis = [
            'total_clientes' => Cliente::count(),
            'activos' => Cliente::where('estado_cuenta', 'activo')->count(),
            'inactivos' => Cliente::whereIn('estado_cuenta', ['inactivo', 'autoexcluido'])->count(),
            'nuevos_mes' => Cliente::whereMonth('fecha_registro', now()->month)
                ->whereYear('fecha_registro', now()->year)
                ->count(),
            'premios_entregados' => Premio::where('estado', 'entregado')->count(),
            'premios_pendientes' => Premio::where('estado', 'pendiente')->count(),
        ];

        $estadisticasMensuales = Movimiento::select(
                DB::raw("TO_CHAR(fecha_movimiento, 'YYYY-MM') as mes"),
                DB::raw("SUM(CASE WHEN tipo = 'recarga' THEN monto ELSE 0 END) as total_recargas"),
                DB::raw("SUM(CASE WHEN tipo = 'retiro' THEN monto ELSE 0 END) as total_retiros"),
                DB::raw("COUNT(*) as cantidad_movimientos")
            )
            ->groupBy('mes')
            ->orderBy('mes')
            ->limit(6)
            ->get();

        $actividadReciente = AuditoriaMovimiento::with(['usuario', 'movimiento.cliente'])
            ->orderByDesc('created_at')
            ->limit(8)
            ->get();

        return Inertia::render('Dashboard', [
            'kpis' => $kpis,
            'estadisticasMensuales' => $estadisticasMensuales,
            'actividadReciente' => $actividadReciente,
        ]);
    }
}