<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Comunicacion extends Model
{
    protected $table = 'comunicaciones';

    protected $fillable = [
        'cliente_id',
        'enviado_por',
        'canal',
        'categoria',
        'mensaje',
        'consentimiento_verificado',
        'estado_envio',
        'fecha_envio',
    ];

    protected $casts = [
        'consentimiento_verificado' => 'boolean',
        'fecha_envio' => 'datetime',
    ];

    public function cliente(): BelongsTo
    {
        return $this->belongsTo(Cliente::class);
    }

    public function remitente(): BelongsTo
    {
        return $this->belongsTo(User::class, 'enviado_por');
    }
}