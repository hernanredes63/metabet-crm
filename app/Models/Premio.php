<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Premio extends Model
{
    protected $fillable = [
        'sorteo_id',
        'cliente_id',
        'nombre_premio',
        'descripcion',
        'estado',
        'fecha_entrega',
        'foto_entrega_path',
        'entregado_por',
    ];

    protected $casts = [
        'fecha_entrega' => 'date',
    ];

    protected $appends = ['foto_url'];

    public function getFotoUrlAttribute(): ?string
    {
        return $this->foto_entrega_path
            ? asset('storage/' . $this->foto_entrega_path)
            : null;
    }

    public function sorteo(): BelongsTo
    {
        return $this->belongsTo(Sorteo::class);
    }

    public function cliente(): BelongsTo
    {
        return $this->belongsTo(Cliente::class);
    }

    public function entregador(): BelongsTo
    {
        return $this->belongsTo(User::class, 'entregado_por');
    }
}