<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Sorteo extends Model
{
    protected $fillable = [
        'titulo',
        'mes_periodo',
        'reglas_participacion',
        'total_participantes',
        'estado',
        'fecha_sorteo',
        'ejecutado_por',
    ];

    protected $casts = [
        'fecha_sorteo' => 'datetime',
    ];

    public function premios(): HasMany
    {
        return $this->hasMany(Premio::class);
    }

    public function ejecutor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'ejecutado_por');
    }
}