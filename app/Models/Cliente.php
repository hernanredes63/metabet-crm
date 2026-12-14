<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Cliente extends Model
{
    protected $table = 'clientes';

    protected $fillable = [
        'codigo_usuario',
        'nombre_completo',
        'celular',
        'fecha_nacimiento',
        'fecha_registro',
        'estado_cuenta',
        'canal_preferido',
        'consentimiento_comunicaciones',
        'fecha_consentimiento',
        'saldo_referencial',
        'observaciones',
    ];

    protected $casts = [
        'fecha_nacimiento' => 'date',
        'fecha_registro' => 'date',
        'consentimiento_comunicaciones' => 'boolean',
        'fecha_consentimiento' => 'datetime',
        'saldo_referencial' => 'decimal:2',
    ];

    protected $appends = [
        'edad',
        'es_elegible_comunicacion',
        'cumple_mes',
        'es_inactivo_analitico',
        'whatsapp_url',
    ];

    public function movimientos(): HasMany
    {
        return $this->hasMany(Movimiento::class)->orderByDesc('fecha_movimiento');
    }

    public function premios(): HasMany
    {
        return $this->hasMany(Premio::class);
    }

    public function comunicaciones(): HasMany
    {
        return $this->hasMany(Comunicacion::class)->orderByDesc('fecha_envio');
    }

    public function getEdadAttribute(): int
    {
        return $this->fecha_nacimiento ? Carbon::parse($this->fecha_nacimiento)->age : 0;
    }

    public function getEsElegibleComunicacionAttribute(): bool
    {
        return $this->estado_cuenta === 'activo'
            && $this->consentimiento_comunicaciones === true
            && in_array($this->canal_preferido, ['whatsapp', 'sms'], true)
            && $this->edad >= 18;
    }

    public function getCumpleMesAttribute(): bool
    {
        return $this->fecha_nacimiento && $this->fecha_nacimiento->month === now()->month;
    }

    public function getEsInactivoAnaliticoAttribute(): bool
    {
        $ultimo = $this->movimientos()->max('fecha_movimiento');
        return !$ultimo || Carbon::parse($ultimo)->diffInDays(now()) >= 30;
    }

    public function getWhatsappUrlAttribute(): ?string
    {
        if (!$this->consentimiento_comunicaciones || $this->canal_preferido !== 'whatsapp') {
            return null;
        }
        $numero = preg_replace('/[^0-9]/', '', $this->celular);
        return "https://wa.me/{$numero}";
    }
}