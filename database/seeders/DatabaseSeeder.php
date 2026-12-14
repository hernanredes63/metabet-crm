<?php

namespace Database\Seeders;

use App\Models\AuditoriaMovimiento;
use App\Models\Cliente;
use App\Models\Comunicacion;
use App\Models\Movimiento;
use App\Models\Premio;
use App\Models\Sorteo;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::create([
            'name' => 'Hernán Admin',
            'email' => 'admin@metabet.bo',
            'password' => Hash::make('Metabet2026*'),
            'rol' => 'admin',
            'activo' => true,
        ]);

        $operador = User::create([
            'name' => 'Operador Soporte',
            'email' => 'operador@metabet.bo',
            'password' => Hash::make('Metabet2026*'),
            'rol' => 'operador',
            'activo' => true,
        ]);

        $c1 = Cliente::create([
            'codigo_usuario' => 'MB-1001',
            'nombre_completo' => 'Carlos Mendoza Rojas',
            'celular' => '+591 71023456',
            'fecha_nacimiento' => '1994-05-14',
            'fecha_registro' => '2026-09-10',
            'estado_cuenta' => 'activo',
            'canal_preferido' => 'whatsapp',
            'consentimiento_comunicaciones' => true,
            'fecha_consentimiento' => now()->subMonths(2),
            'saldo_referencial' => 450.00,
            'observaciones' => 'Cliente verificado, participa en sorteos mensuales.',
        ]);

        $c2 = Cliente::create([
            'codigo_usuario' => 'MB-1002',
            'nombre_completo' => 'Valeria Suárez Pinto',
            'celular' => '+591 76543210',
            'fecha_nacimiento' => '1998-11-22',
            'fecha_registro' => '2026-10-03',
            'estado_cuenta' => 'activo',
            'canal_preferido' => 'sms',
            'consentimiento_comunicaciones' => true,
            'fecha_consentimiento' => now()->subMonth(),
            'saldo_referencial' => 1200.00,
            'observaciones' => 'Prefiere notificaciones solo por SMS.',
        ]);

        $c3 = Cliente::create([
            'codigo_usuario' => 'MB-1003',
            'nombre_completo' => 'Jorge Luis Justiniano',
            'celular' => '+591 69011223',
            'fecha_nacimiento' => '1990-02-08',
            'fecha_registro' => '2026-08-19',
            'estado_cuenta' => 'autoexcluido',
            'canal_preferido' => 'ninguno',
            'consentimiento_comunicaciones' => false,
            'saldo_referencial' => 0.00,
            'observaciones' => 'Autoexclusión voluntaria solicitada por juego responsable.',
        ]);

        $c4 = Cliente::create([
            'codigo_usuario' => 'MB-1004',
            'nombre_completo' => 'Andrea Roca Vaca',
            'celular' => '+591 72199887',
            'fecha_nacimiento' => '2001-07-30',
            'fecha_registro' => now()->subDays(5)->toDateString(),
            'estado_cuenta' => 'activo',
            'canal_preferido' => 'whatsapp',
            'consentimiento_comunicaciones' => true,
            'fecha_consentimiento' => now()->subDays(5),
            'saldo_referencial' => 150.00,
            'observaciones' => 'Nuevo registro del mes.',
        ]);

        $mov = Movimiento::create([
            'cliente_id' => $c1->id,
            'registrado_por' => $admin->id,
            'tipo' => 'recarga',
            'monto' => 300.00,
            'referencia_externa' => 'QR-BCP-88412',
            'descripcion' => 'Recarga autorizada vía QR',
            'fecha_movimiento' => now()->subDays(2),
        ]);

        AuditoriaMovimiento::create([
            'movimiento_id' => $mov->id,
            'usuario_id' => $admin->id,
            'accion' => 'creacion',
            'valores_anteriores' => null,
            'valores_nuevos' => ['tipo' => 'recarga', 'monto' => 300.00],
            'motivo_obligatorio' => 'Registro inicial verificado con comprobante bancario',
            'ip_origen' => '192.168.56.1',
        ]);

        $sorteo = Sorteo::create([
            'titulo' => 'Gran Sorteo Deportivo Diciembre 2026',
            'mes_periodo' => '2026-12',
            'reglas_participacion' => '1 ticket por cada movimiento autorizado en el mes. Solo cuentas activas mayores de 18 años.',
            'total_participantes' => 3,
            'estado' => 'realizado',
            'fecha_sorteo' => now()->subDay(),
            'ejecutado_por' => $admin->id,
        ]);

        Premio::create([
            'sorteo_id' => $sorteo->id,
            'cliente_id' => $c2->id,
            'nombre_premio' => 'Camiseta Oficial Selección + Balón Pro',
            'descripcion' => 'Premio principal del sorteo mensual',
            'estado' => 'pendiente',
        ]);

        Comunicacion::create([
            'cliente_id' => $c2->id,
            'enviado_por' => $operador->id,
            'canal' => 'sms',
            'categoria' => 'premio',
            'mensaje' => 'METABET: ¡Felicidades Valeria! Resultaste ganadora del Sorteo Diciembre 2026. Coordina la entrega de tu premio en soporte.',
            'consentimiento_verificado' => true,
            'estado_envio' => 'enviado',
            'fecha_envio' => now()->subHours(5),
        ]);
    }
}