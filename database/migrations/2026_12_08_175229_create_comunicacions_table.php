

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('comunicaciones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cliente_id')->constrained('clientes')->cascadeOnDelete();
            $table->foreignId('enviado_por')->constrained('users')->restrictOnDelete();
            $table->enum('canal', ['whatsapp', 'sms']);
            $table->enum('categoria', ['premio', 'resultado_sorteo', 'novedad_autorizada', 'soporte']);
            $table->text('mensaje');
            $table->boolean('consentimiento_verificado')->default(true);
            $table->enum('estado_envio', ['enviado', 'bloqueado_optout', 'fallido'])->default('enviado');
            $table->timestamp('fecha_envio');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('comunicaciones');
    }
};