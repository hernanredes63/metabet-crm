<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AuditoriaMovimiento extends Model
{
    public $timestamps = false;

    protected $table = 'auditoria_movimientos';

    protected $fillable = [
        'movimiento_id',
        'usuario_id',
        'accion',
        'valores_anteriores',
        'valores_nuevos',
        'motivo_obligatorio',
        'ip_origen',
        'created_at',
    ];

    protected $casts = [
        'valores_anteriores' => 'array',
        'valores_nuevos' => 'array',
        'created_at' => 'datetime',
    ];

    public function movimiento(): BelongsTo
    {
        return $this->belongsTo(Movimiento::class);
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class, 'usuario_id');
    }
}