<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use App\Models\Comunicacion;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ComunicacionController extends Controller
{
    private array $palabrasProhibidas = [
        'recarga ya', 'apuesta ahora', 'duplica tu deposito', 'bono por recarga',
        'deposita hoy', 'no te quedes sin apostar', 'multiplica tu dinero',
    ];

    public function index()
    {
        $cumpleaneros = Cliente::where('estado_cuenta', 'activo')
            ->where('consentimiento_comunicaciones', true)
            ->whereMonth('fecha_nacimiento', now()->month)
            ->get();

        return Inertia::render('Comunicaciones/Index', [
            'historial' => Comunicacion::with(['cliente', 'remitente'])->orderByDesc('fecha_envio')->limit(30)->get(),
            'clientes' => Cliente::select('id', 'codigo_usuario', 'nombre_completo', 'celular', 'canal_preferido', 'consentimiento_comunicaciones', 'estado_cuenta')->get(),
            'cumpleaneros' => $cumpleaneros,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'cliente_id' => 'required|exists:clientes,id',
            'categoria' => 'required|in:premio,resultado_sorteo,novedad_autorizada,soporte',
            'mensaje' => 'required|string|max:500',
        ]);

        $textoNormalizado = mb_strtolower($data['mensaje']);
        foreach ($this->palabrasProhibidas as $frase) {
            if (str_contains($textoNormalizado, $frase)) {
                return back()->withErrors([
                    'mensaje' => "Política de Juego Responsable: El mensaje contiene términos de incitación a recargar o apostar ('{$frase}').",
                ]);
            }
        }

        $cliente = Cliente::findOrFail($data['cliente_id']);

        if (!$cliente->es_elegible_comunicacion) {
            Comunicacion::create([
                'cliente_id' => $cliente->id,
                'enviado_por' => $request->user()->id,
                'canal' => $cliente->canal_preferido === 'sms' ? 'sms' : 'whatsapp',
                'categoria' => $data['categoria'],
                'mensaje' => $data['mensaje'],
                'consentimiento_verificado' => false,
                'estado_envio' => 'bloqueado_optout',
                'fecha_envio' => now(),
            ]);

            return back()->withErrors(['cliente_id' => 'Envío bloqueado: El cliente no otorgó consentimiento o está autoexcluido.']);
        }

        Comunicacion::create([
            'cliente_id' => $cliente->id,
            'enviado_por' => $request->user()->id,
            'canal' => $cliente->canal_preferido,
            'categoria' => $data['categoria'],
            'mensaje' => $data['mensaje'],
            'consentimiento_verificado' => true,
            'estado_envio' => 'enviado',
            'fecha_envio' => now(),
        ]);

        return back()->with('success', "Notificación registrada para envío por {$cliente->canal_preferido}.");
    }

    public function excluirInmediato(Cliente $cliente)
    {
        $cliente->update([
            'consentimiento_comunicaciones' => false,
            'canal_preferido' => 'ninguno',
        ]);

        return back()->with('success', "Cliente {$cliente->codigo_usuario} excluido inmediatamente de comunicaciones.");
    }
}