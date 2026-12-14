
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sorteos', function (Blueprint $table) {
            $table->id();
            $table->string('titulo', 150);
            $table->string('mes_periodo', 20); // Ej: 2026-12
            $table->text('reglas_participacion')->nullable();
            $table->integer('total_participantes')->default(0);
            $table->enum('estado', ['programado', 'realizado'])->default('programado');
            $table->timestamp('fecha_sorteo')->nullable();
            $table->foreignId('ejecutado_por')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sorteos');
    }
};