<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Comunicacion;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ClienteController extends Controller
{
    public function index(Request $request)
    {
        $clientes = Cliente::withCount('movimientos')
            ->when($request->search, function ($q, $search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('nombre_completo', 'ilike', "%{$search}%")
                        ->orWhere('codigo_usuario', 'ilike', "%{$search}%")
                        ->orWhere('celular', 'ilike', "%{$search}%");
                });
            })
            ->when($request->segmento, function ($q, $seg) {
                match ($seg) {
                    'activos' => $q->where('estado_cuenta', 'activo'),
                    'nuevos' => $q->where('fecha_registro', '>=', now()->subDays(15)->toDateString()),
                    'inactivos_30d' => $q->where('estado_cuenta', 'activo')
                        ->whereDoesntHave('movimientos', fn($m) => $m->where('fecha_movimiento', '>=', now()->subDays(30))),
                    'cumpleanos' => $q->whereMonth('fecha_nacimiento', now()->month),
                    'autoexcluidos' => $q->where('estado_cuenta', 'autoexcluido'),
                    default => null,
                };
            })
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Clientes/Index', [
            'clientes' => $clientes,
            'filters' => $request->only(['search', 'segmento']),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'codigo_usuario' => 'required|string|max:30|unique:clientes,codigo_usuario',
            'nombre_completo' => 'required|string|max:150',
            'celular' => 'required|string|max:25|unique:clientes,celular',
            'fecha_nacimiento' => [
                'required',
                'date',
                function ($attribute, $value, $fail) {
                    if (Carbon::parse($value)->age < 18) {
                        $fail('Control de edad: El cliente debe ser mayor de 18 años para registrarse en METABET.');
                    }
                },
            ],
            'canal_preferido' => 'required|in:whatsapp,sms,ninguno',
            'consentimiento_comunicaciones' => 'boolean',
            'observaciones' => 'nullable|string',
        ]);

        $consentimiento = (bool) ($data['consentimiento_comunicaciones'] ?? false);

        $cliente = Cliente::create([
            ...$data,
            'fecha_registro' => now()->toDateString(),
            'estado_cuenta' => 'activo',
            'consentimiento_comunicaciones' => $consentimiento,
            'fecha_consentimiento' => $consentimiento ? now() : null,
        ]);

        if ($cliente->es_elegible_comunicacion) {
            Comunicacion::create([
                'cliente_id' => $cliente->id,
                'enviado_por' => $request->user()->id,
                'canal' => $cliente->canal_preferido,
                'categoria' => 'novedad_autorizada',
                'mensaje' => "Bienvenido/a a METABET, {$cliente->nombre_completo}. Tu código de usuario es {$cliente->codigo_usuario}. Recuerda que puedes solicitar soporte o darte de baja en cualquier momento.",
                'consentimiento_verificado' => true,
                'estado_envio' => 'enviado',
                'fecha_envio' => now(),
            ]);
        }

        return back()->with('success', 'Cliente registrado y automatización de bienvenida procesada.');
    }

    public function update(Request $request, Cliente $cliente)
    {
        $data = $request->validate([
            'nombre_completo' => 'required|string|max:150',
            'celular' => 'required|string|max:25|unique:clientes,celular,' . $cliente->id,
            'estado_cuenta' => 'required|in:activo,inactivo,autoexcluido',
            'canal_preferido' => 'required|in:whatsapp,sms,ninguno',
            'consentimiento_comunicaciones' => 'boolean',
            'observaciones' => 'nullable|string',
        ]);

        if ($data['estado_cuenta'] === 'autoexcluido') {
            $data['consentimiento_comunicaciones'] = false;
            $data['canal_preferido'] = 'ninguno';
        }

        if (($data['consentimiento_comunicaciones'] ?? false) && !$cliente->consentimiento_comunicaciones) {
            $data['fecha_consentimiento'] = now();
        }

        $cliente->update($data);

        return back()->with('success', 'Datos del cliente actualizados.');
    }


    public function show(Cliente $cliente)
    {
        $cliente->load([
            'movimientos.registrador',
            'premios.sorteo',
            'premios.entregador',
            'comunicaciones.remitente',
        ]);

        $puntosMes = (int) floor(
            $cliente->movimientos()
                ->whereMonth('fecha_movimiento', now()->month)
                ->whereYear('fecha_movimiento', now()->year)
                ->sum('monto') / 10
        );

        return Inertia::render('Clientes/Show', [
            'cliente' => $cliente,
            'puntosMes' => $puntosMes,
        ]);
    }
}