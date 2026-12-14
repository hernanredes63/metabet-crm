
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm } from '@inertiajs/react';
import { Send, Ban } from 'lucide-react';

export default function ComunicacionesIndex({ historial, clientes, cumpleaneros = [] }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        cliente_id: '',
        categoria: 'premio',
        mensaje: '',
    });

    const enviar = (e) => {
        e.preventDefault();
        post(route('comunicaciones.store'), { onSuccess: () => reset('mensaje') });
    };

    const excluir = (id) => {
        router.post(route('comunicaciones.excluir', id));
    };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-black tracking-wide">COMUNICACIONES RESPONSABLES</h2>}>
            <Head title="Comunicaciones - METABET" />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Columna 1: Redactor */}
                <form onSubmit={enviar} className="bg-[#111715] border border-emerald-950/80 rounded-2xl p-6 space-y-4 h-fit">
                    <h3 className="font-bold text-sm uppercase text-[#00E676]">Enviar Notificación Informativa</h3>
                    <p className="text-xs text-zinc-400">
                        Solo se permiten avisos informativos de premios, resultados o soporte a usuarios con consentimiento activo.
                    </p>

                    <select
                        value={data.cliente_id}
                        onChange={(e) => setData('cliente_id', e.target.value)}
                        className="w-full bg-zinc-900 border-zinc-800 rounded-xl text-sm text-white"
                        required
                    >
                        <option value="">Seleccionar destinatario...</option>
                        {clientes.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.codigo_usuario} - {c.nombre_completo} [{c.consentimiento_comunicaciones ? c.canal_preferido : 'SIN CONSENTIMIENTO'}]
                            </option>
                        ))}
                    </select>

                    <select
                        value={data.categoria}
                        onChange={(e) => setData('categoria', e.target.value)}
                        className="w-full bg-zinc-900 border-zinc-800 rounded-xl text-sm text-white"
                    >
                        <option value="premio">Aviso de Premio</option>
                        <option value="resultado_sorteo">Resultado de Sorteo</option>
                        <option value="novedad_autorizada">Novedad Autorizada</option>
                        <option value="soporte">Atención / Soporte</option>
                    </select>

                    <textarea
                        rows="4"
                        placeholder="Escribe el mensaje informativo (prohibido incentivar apuestas o recargas)..."
                        value={data.mensaje}
                        onChange={(e) => setData('mensaje', e.target.value)}
                        className="w-full bg-zinc-900 border-zinc-800 rounded-xl text-sm text-white"
                        required
                    />

                    {(errors.mensaje || errors.cliente_id) && (
                        <p className="text-xs text-red-400 bg-red-950/50 p-2.5 rounded-xl border border-red-500">
                            {errors.mensaje || errors.cliente_id}
                        </p>
                    )}

                    <button disabled={processing} className="w-full py-2.5 bg-[#00E676] text-black font-bold text-sm rounded-xl flex items-center justify-center gap-2">
                        <Send size={16} /> Registrar y Enviar
                    </button>
                </form>

                {/* Columnas 2 y 3: Cumpleaños, Opt-Out e Historial */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Automatización de Cumpleaños */}
                    <div className="bg-[#111715] border border-emerald-950/80 rounded-2xl p-6">
                        <h3 className="font-bold text-sm uppercase text-[#00E676] mb-3">
                            Automatización: Cumpleaños del Mes (Con Consentimiento)
                        </h3>
                        {cumpleaneros.length === 0 ? (
                            <p className="text-xs text-zinc-500">No hay clientes activos cumpliendo años este mes con autorización.</p>
                        ) : (
                            <div className="space-y-2">
                                {cumpleaneros.map((c) => {
                                    const saludo = `¡Feliz cumpleaños ${c.nombre_completo}! El equipo de METABET te desea un excelente día.`;
                                    return (
                                        <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-zinc-900 text-xs">
                                            <span>
                                                <strong>{c.nombre_completo}</strong> ({c.codigo_usuario}) — Canal: {c.canal_preferido.toUpperCase()}
                                            </span>
                                            <div className="flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setData({ cliente_id: c.id, categoria: 'novedad_autorizada', mensaje: saludo })}
                                                    className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg font-bold"
                                                >
                                                    Cargar saludo
                                                </button>
                                                {c.whatsapp_url && (
                                                    <a
                                                        href={`${c.whatsapp_url}?text=${encodeURIComponent(saludo)}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="px-3 py-1 bg-[#00E676] text-black rounded-lg font-bold"
                                                    >
                                                        Abrir WhatsApp
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Control de Consentimiento y Exclusión Inmediata */}
                    <div className="bg-[#111715] border border-emerald-950/80 rounded-2xl p-6">
                        <h3 className="font-bold text-sm uppercase mb-3">Control de Consentimiento y Exclusión Inmediata</h3>
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                            {clientes.map((c) => (
                                <div key={c.id} className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-900 text-xs">
                                    <span>
                                        <strong>{c.codigo_usuario}</strong> {c.nombre_completo} —{' '}
                                        <span className={c.consentimiento_comunicaciones ? 'text-[#00E676]' : 'text-red-400'}>
                                            {c.consentimiento_comunicaciones ? `Activo (${c.canal_preferido})` : 'Excluido'}
                                        </span>
                                    </span>
                                    {c.consentimiento_comunicaciones && (
                                        <button
                                            type="button"
                                            onClick={() => excluir(c.id)}
                                            className="px-3 py-1 bg-red-950 text-red-400 border border-red-800 rounded-lg flex items-center gap-1 font-bold"
                                        >
                                            <Ban size={12} /> Excluir ya
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Historial de Mensajes Enviados */}
                    <div className="bg-[#111715] border border-emerald-950/80 rounded-2xl p-6">
                        <h3 className="font-bold text-sm uppercase mb-3">Historial de Mensajes Enviados</h3>
                        <div className="space-y-3">
                            {historial.map((h) => (
                                <div key={h.id} className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs">
                                    <div className="flex justify-between font-bold">
                                        <span>{h.cliente?.nombre_completo} ({h.canal.toUpperCase()})</span>
                                        <span className="text-[#00E676]">{h.estado_envio}</span>
                                    </div>
                                    <p className="text-zinc-300 mt-1">{h.mensaje}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}