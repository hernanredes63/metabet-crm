

<?php

namespace App\Exports;

use App\Models\Movimiento;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class MovimientosExport implements FromCollection, WithHeadings, WithMapping
{
    public function __construct(
        protected ?string $desde = null,
        protected ?string $hasta = null,
        protected ?string $tipo = null
    ) {}

    public function collection()
    {
        return Movimiento::with(['cliente', 'registrador'])
            ->when($this->desde, fn($q) => $q->whereDate('fecha_movimiento', '>=', $this->desde))
            ->when($this->hasta, fn($q) => $q->whereDate('fecha_movimiento', '<=', $this->hasta))
            ->when($this->tipo, fn($q) => $q->where('tipo', $this->tipo))
            ->orderByDesc('fecha_movimiento')
            ->get();
    }

    public function headings(): array
    {
        return ['ID', 'Fecha', 'Código Cliente', 'Cliente', 'Tipo', 'Monto (Bs)', 'Referencia', 'Descripción', 'Registrado Por'];
    }

    public function map($mov): array
    {
        return [
            $mov->id,
            $mov->fecha_movimiento->format('Y-m-d H:i'),
            $mov->cliente->codigo_usuario,
            $mov->cliente->nombre_completo,
            strtoupper($mov->tipo),
            $mov->monto,
            $mov->referencia_externa ?? '-',
            $mov->descripcion ?? '-',
            $mov->registrador->name,
        ];
    }
}