<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('clientes', function (Blueprint $table) {
            $table->id();
            $table->string('codigo_usuario', 30)->unique();
            $table->string('nombre_completo', 150);
            $table->string('celular', 25)->unique();
            $table->date('fecha_nacimiento');
            $table->date('fecha_registro');
            $table->enum('estado_cuenta', ['activo', 'inactivo', 'autoexcluido'])->default('activo');
            $table->enum('canal_preferido', ['whatsapp', 'sms', 'ninguno'])->default('whatsapp');
            $table->boolean('consentimiento_comunicaciones')->default(false);
            $table->timestamp('fecha_consentimiento')->nullable();
            $table->decimal('saldo_referencial', 12, 2)->default(0);
            $table->text('observaciones')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('clientes');
    }
};