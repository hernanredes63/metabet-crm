import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ArrowLeftRight, Trophy, MessageSquare, ShieldCheck, ExternalLink } from 'lucide-react';

export default function ClienteShow({ cliente, puntosMes }) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('clientes.index')}
                            className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 transition"
                        >
                            <ArrowLeft size={18} />
                        </Link>
                        <div>
                            <span className="text-xs font-bold text-[#00E676] uppercase tracking-wider">
                                Perfil 360° · {cliente.codigo_usuario}
                            </span>
                            <h2 className="text-xl font-black tracking-wide leading-tight">{cliente.nombre_completo}</h2>
                        </div>
                    </div>

                    <span
                        className={`px-3 py-1 rounded-full text-xs font-black uppercase ${
                            cliente.estado_cuenta === 'activo'
                                ? 'bg-emerald-950 text-[#00E676] border border-[#00E676]/40'
                                : cliente.estado_cuenta === 'autoexcluido'
                                ? 'bg-red-950 text-red-400 border border-red-500/40'
                                : 'bg-zinc-800 text-zinc-400'
                        }`}
                    >
                        {cliente.estado_cuenta}
                    </span>
                </div>
            }
        >
            <Head title={`${cliente.codigo_usuario} - Perfil 360°`} />

            {/* Resumen Superior */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-[#111715] border border-emerald-950/80 rounded-2xl p-5">
                    <p className="text-xs uppercase text-zinc-400 font-bold">Saldo Referencial</p>
                    <p className="text-2xl font-black text-[#00E676] mt-1">Bs {cliente.saldo_referencial}</p>
                </div>
                <div className="bg-[#111715] border border-emerald-950/80 rounded-2xl p-5">
                    <p className="text-xs uppercase text-zinc-400 font-bold">Puntos Sorteo (Mes)</p>
                    <p className="text-2xl font-black text-white mt-1">{puntosMes} pts</p>
                </div>
                <div className="bg-[#111715] border border-emerald-950/80 rounded-2xl p-5">
                    <p className="text-xs uppercase text-zinc-400 font-bold">Edad y Contacto</p>
                    <p className="text-base font-bold text-white mt-1">{cliente.edad} años · {cliente.celular}</p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">Registro: {cliente.fecha_registro?.slice(0, 10)}</p>
                </div>
                <div className="bg-[#111715] border border-emerald-950/80 rounded-2xl p-5 flex flex-col justify-between">
                    <div>
                        <p className="text-xs uppercase text-zinc-400 font-bold flex items-center gap-1">
                            <ShieldCheck size={14} className="text-[#00E676]" /> Consentimiento
                        </p>
                        <p className="text-sm font-bold mt-1">
                            {cliente.consentimiento_comunicaciones
                                ? `Autorizado (${cliente.canal_preferido.toUpperCase()})`
                                : 'Sin autorización / Excluido'}
                        </p>
                    </div>
                    {cliente.whatsapp_url && (
                        <a
                            href={cliente.whatsapp_url}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#00E676] hover:underline"
                        >
                            Abrir chat WhatsApp <ExternalLink size={12} />
                        </a>
                    )}
                </div>
            </div>

            {cliente.observaciones && (
                <div className="mb-6 p-4 rounded-2xl bg-[#111715] border border-zinc-800 text-xs text-zinc-300">
                    <strong className="text-zinc-400 uppercase mr-2">Observaciones:</strong>
                    {cliente.observaciones}
                </div>
            )}

            {/* Tres columnas de historial */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Movimientos */}
                <div className="bg-[#111715] border border-emerald-950/80 rounded-2xl p-5">
                    <h3 className="font-bold text-sm uppercase text-[#00E676] mb-4 flex items-center gap-2">
                        <ArrowLeftRight size={16} /> Movimientos ({cliente.movimientos?.length || 0})
                    </h3>
                    <div className="space-y-2.5 max-h-96 overflow-y-auto">
                        {cliente.movimientos?.length === 0 && (
                            <p className="text-xs text-zinc-500">Sin movimientos registrados.</p>
                        )}
                        {cliente.movimientos?.map((m) => (
                            <div key={m.id} className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs">
                                <div className="flex justify-between font-bold">
                                    <span className="uppercase text-white">{m.tipo}</span>
                                    <span className={m.tipo === 'retiro' ? 'text-red-400' : 'text-[#00E676]'}>
                                        {m.tipo === 'retiro' ? '-' : '+'} Bs {m.monto}
                                    </span>
                                </div>
                                <p className="text-zinc-400 mt-1">{m.descripcion || m.referencia_externa || 'Movimiento autorizado'}</p>
                                <p className="text-[10px] text-zinc-500 mt-1">
                                    {new Date(m.fecha_movimiento).toLocaleString()} · Por: {m.registrador?.name}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Premios */}
                <div className="bg-[#111715] border border-emerald-950/80 rounded-2xl p-5">
                    <h3 className="font-bold text-sm uppercase text-[#00E676] mb-4 flex items-center gap-2">
                        <Trophy size={16} /> Premios y Sorteos ({cliente.premios?.length || 0})
                    </h3>
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                        {cliente.premios?.length === 0 && (
                            <p className="text-xs text-zinc-500">Aún no tiene premios registrados.</p>
                        )}
                        {cliente.premios?.map((p) => (
                            <div key={p.id} className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs flex justify-between gap-3">
                                <div>
                                    <span
                                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                            p.estado === 'entregado'
                                                ? 'bg-emerald-950 text-[#00E676]'
                                                : 'bg-amber-950 text-amber-400'
                                        }`}
                                    >
                                        {p.estado}
                                    </span>
                                    <p className="font-bold text-white mt-1.5">{p.nombre_premio}</p>
                                    {p.sorteo && <p className="text-zinc-400 mt-0.5">{p.sorteo.titulo}</p>}
                                    {p.fecha_entrega && (
                                        <p className="text-[10px] text-zinc-500 mt-1">Entregado: {p.fecha_entrega.slice(0, 10)}</p>
                                    )}
                                </div>
                                {p.foto_url && (
                                    <img
                                        src={p.foto_url}
                                        alt="Evidencia"
                                        className="w-16 h-16 object-cover rounded-lg border border-zinc-700"
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Comunicaciones */}
                <div className="bg-[#111715] border border-emerald-950/80 rounded-2xl p-5">
                    <h3 className="font-bold text-sm uppercase text-[#00E676] mb-4 flex items-center gap-2">
                        <MessageSquare size={16} /> Comunicaciones ({cliente.comunicaciones?.length || 0})
                    </h3>
                    <div className="space-y-2.5 max-h-96 overflow-y-auto">
                        {cliente.comunicaciones?.length === 0 && (
                            <p className="text-xs text-zinc-500">Sin mensajes registrados.</p>
                        )}
                        {cliente.comunicaciones?.map((com) => (
                            <div key={com.id} className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs">
                                <div className="flex justify-between font-bold">
                                    <span className="uppercase text-[#00E676]">{com.canal}</span>
                                    <span className="text-zinc-400">{com.estado_envio}</span>
                                </div>
                                <p className="text-zinc-300 mt-1">{com.mensaje}</p>
                                <p className="text-[10px] text-zinc-500 mt-1">
                                    {new Date(com.fecha_envio).toLocaleString()}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}