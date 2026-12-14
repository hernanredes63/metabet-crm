import { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { Trophy, Camera, Sparkles } from 'lucide-react';

export default function PremiosIndex({ premios, sorteos, clientesActivos }) {
    const [premioEntrega, setPremioEntrega] = useState(null);

    const sorteoForm = useForm({
        titulo: '',
        mes_periodo: '2026-12',
        nombre_premio: '',
        reglas_participacion: '',
    });

    const entregaForm = useForm({
        fecha_entrega: new Date().toISOString().slice(0, 10),
        foto_entrega: null,
    });

    const lanzarSorteo = (e) => {
        e.preventDefault();
        sorteoForm.post(route('sorteos.ejecutar'), { onSuccess: () => sorteoForm.reset() });
    };

    const confirmarEntrega = (e) => {
        e.preventDefault();
        entregaForm.post(route('premios.entregar', premioEntrega.id), {
            forceFormData: true,
            onSuccess: () => {
                setPremioEntrega(null);
                entregaForm.reset();
            },
        });
    };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-black tracking-wide">SORTEOS Y GESTIÓN DE PREMIOS</h2>}>
            <Head title="Premios y Sorteos - METABET" />

            {/* Ejecutar sorteo mensual */}
            <div className="bg-[#111715] border border-emerald-950/80 rounded-2xl p-6 mb-6">
                <h3 className="font-bold text-sm uppercase text-[#00E676] mb-4 flex items-center gap-2">
                    <Sparkles size={16} /> Ejecutar Nuevo Sorteo Mensual (Solo clientes activos +18)
                </h3>
                <form onSubmit={lanzarSorteo} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <input
                        type="text"
                        placeholder="Título del sorteo"
                        value={sorteoForm.data.titulo}
                        onChange={(e) => sorteoForm.setData('titulo', e.target.value)}
                        className="bg-zinc-900 border-zinc-800 rounded-xl text-sm text-white"
                        required
                    />
                    <input
                        type="month"
                        value={sorteoForm.data.mes_periodo}
                        onChange={(e) => sorteoForm.setData('mes_periodo', e.target.value)}
                        className="bg-zinc-900 border-zinc-800 rounded-xl text-sm text-white"
                        required
                    />
                    <input
                        type="text"
                        placeholder="Premio a sortear"
                        value={sorteoForm.data.nombre_premio}
                        onChange={(e) => sorteoForm.setData('nombre_premio', e.target.value)}
                        className="bg-zinc-900 border-zinc-800 rounded-xl text-sm text-white"
                        required
                    />
                    <button className="bg-[#00E676] text-black font-bold text-sm rounded-xl py-2.5">
                        Sortear Ganador ({clientesActivos.length} elegibles)
                    </button>
                </form>



                {/* Ranking de Puntos para Sorteos */}
            <div className="bg-[#111715] border border-emerald-950/80 rounded-2xl p-6 mb-6">
                <h3 className="font-bold text-sm uppercase text-[#00E676] mb-3">
                    Ranking de Puntos del Mes (1 pt por cada Bs 10 autorizados)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {clientesActivos.map((c, idx) => (
                        <div key={c.id} className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                            <div>
                                <span className="text-[10px] font-bold text-zinc-500">#{idx + 1} · {c.codigo_usuario}</span>
                                <p className="text-xs font-bold text-white truncate">{c.nombre_completo}</p>
                            </div>
                            <span className="px-2.5 py-1 rounded-lg bg-emerald-950 text-[#00E676] font-black text-xs">
                                {c.puntos} pts
                            </span>
                        </div>
                    ))}
                </div>
            </div>



            </div>








            {/* Formulario subir foto de entrega */}
            {premioEntrega && (
                <form onSubmit={confirmarEntrega} className="bg-zinc-900 border border-[#00E676] rounded-2xl p-5 mb-6 space-y-3">
                    <h4 className="font-bold text-sm text-[#00E676] flex items-center gap-2">
                        <Camera size={16} /> Adjuntar Fotografía de Entrega: {premioEntrega.nombre_premio}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <input
                            type="date"
                            value={entregaForm.data.fecha_entrega}
                            onChange={(e) => entregaForm.setData('fecha_entrega', e.target.value)}
                            className="bg-black border-zinc-700 rounded-xl text-sm text-white"
                            required
                        />
                        <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            onChange={(e) => entregaForm.setData('foto_entrega', e.target.files[0])}
                            className="text-xs text-zinc-300"
                            required
                        />
                        <div className="flex gap-2">
                            <button className="px-4 py-2 bg-[#00E676] text-black font-bold text-xs rounded-xl">Confirmar Entrega</button>
                            <button type="button" onClick={() => setPremioEntrega(null)} className="px-4 py-2 bg-zinc-800 text-xs rounded-xl">Cancelar</button>
                        </div>
                    </div>
                </form>
            )}

            {/* Listado de Premios y Ganadores */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {premios.map((p) => (
                    <div key={p.id} className="bg-[#111715] border border-emerald-950/80 rounded-2xl p-5 flex justify-between gap-4">
                        <div>
                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                                p.estado === 'entregado' ? 'bg-emerald-950 text-[#00E676]' : 'bg-amber-950 text-amber-400'
                            }`}>
                                {p.estado}
                            </span>
                            <h4 className="font-bold text-base mt-2 flex items-center gap-2">
                                <Trophy size={16} className="text-[#00E676]" /> {p.nombre_premio}
                            </h4>
                            <p className="text-sm text-zinc-300 mt-1">
                                Ganador: <strong>{p.cliente?.nombre_completo}</strong> ({p.cliente?.codigo_usuario})
                            </p>
                            {p.fecha_entrega && <p className="text-xs text-zinc-400 mt-1">Entregado el: {p.fecha_entrega.slice(0, 10)}</p>}

                            {p.estado === 'pendiente' && (
                                <button
                                    onClick={() => setPremioEntrega(p)}
                                    className="mt-3 px-4 py-2 bg-[#00E676] text-black font-bold text-xs rounded-xl"
                                >
                                    Registrar Entrega con Foto
                                </button>
                            )}
                        </div>

                        {p.foto_url && (
                            <img src={p.foto_url} alt="Entrega" className="w-24 h-24 object-cover rounded-xl border border-zinc-700" />
                        )}
                    </div>
                ))}
            </div>
        </AuthenticatedLayout>
    );
}