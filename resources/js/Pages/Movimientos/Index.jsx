import { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Download, PlusCircle, Lock } from 'lucide-react';

export default function MovimientosIndex({ movimientos, clientes, filters }) {
    const { auth } = usePage().props;
    const isAdmin = auth.user.rol === 'admin';

    const [desde, setDesde] = useState(filters.desde || '');
    const [hasta, setHasta] = useState(filters.hasta || '');
    const [tipo, setTipo] = useState(filters.tipo || '');
    const [auditando, setAuditando] = useState(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        cliente_id: '',
        tipo: 'recarga',
        monto: '',
        referencia_externa: '',
        descripcion: '',
    });

    const editForm = useForm({
        monto: '',
        descripcion: '',
        motivo_obligatorio: '',
    });

    const registrar = (e) => {
        e.preventDefault();
        post(route('movimientos.store'), { onSuccess: () => reset() });
    };

    const filtrar = (e) => {
        e.preventDefault();
        router.get(route('movimientos.index'), { desde, hasta, tipo }, { preserveState: true });
    };

    const abrirAuditoria = (m) => {
        setAuditando(m);
        editForm.setData({ monto: m.monto, descripcion: m.descripcion || '', motivo_obligatorio: '' });
    };

    const guardarConAuditoria = (e) => {
        e.preventDefault();
        editForm.put(route('movimientos.update', auditando.id), {
            onSuccess: () => setAuditando(null),
        });
    };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-black tracking-wide">HISTORIAL Y MOVIMIENTOS AUTORIZADOS</h2>}>
            <Head title="Movimientos - METABET" />

            {/* Registrar movimiento */}
            <form onSubmit={registrar} className="bg-[#111715] border border-emerald-950/80 rounded-2xl p-6 mb-6 grid grid-cols-1 md:grid-cols-5 gap-4">
                <select
                    value={data.cliente_id}
                    onChange={(e) => setData('cliente_id', e.target.value)}
                    className="bg-zinc-900 border-zinc-800 rounded-xl text-sm text-white"
                    required
                >
                    <option value="">Seleccionar cliente activo...</option>
                    {clientes.map((c) => (
                        <option key={c.id} value={c.id}>{c.codigo_usuario} - {c.nombre_completo}</option>
                    ))}
                </select>
                <select
                    value={data.tipo}
                    onChange={(e) => setData('tipo', e.target.value)}
                    className="bg-zinc-900 border-zinc-800 rounded-xl text-sm text-white"
                >
                    <option value="recarga">Recarga Autorizada</option>
                    <option value="retiro">Retiro</option>
                    <option value="ajuste_autorizado">Ajuste Autorizado</option>
                </select>
                <input
                    type="number"
                    step="0.01"
                    placeholder="Monto (Bs)"
                    value={data.monto}
                    onChange={(e) => setData('monto', e.target.value)}
                    className="bg-zinc-900 border-zinc-800 rounded-xl text-sm text-white"
                    required
                />
                <input
                    type="text"
                    placeholder="Referencia / Comprobante"
                    value={data.referencia_externa}
                    onChange={(e) => setData('referencia_externa', e.target.value)}
                    className="bg-zinc-900 border-zinc-800 rounded-xl text-sm text-white"
                />
                <button disabled={processing} className="bg-[#00E676] text-black font-bold text-sm rounded-xl flex items-center justify-center gap-2 py-2.5">
                    <PlusCircle size={16} /> Registrar
                </button>
                {errors.cliente_id && <p className="md:col-span-5 text-xs text-red-400">{errors.cliente_id}</p>}
            </form>

            {/* Filtros y Exportar Excel */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <form onSubmit={filtrar} className="flex flex-wrap gap-2">
                    <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} className="bg-[#111715] border-emerald-950 rounded-xl text-xs text-white" />
                    <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} className="bg-[#111715] border-emerald-950 rounded-xl text-xs text-white" />
                    <select value={tipo} onChange={(e) => setTipo(e.target.value)} className="bg-[#111715] border-emerald-950 rounded-xl text-xs text-white">
                        <option value="">Todos</option>
                        <option value="recarga">Recargas</option>
                        <option value="retiro">Retiros</option>
                    </select>
                    <button className="px-4 py-2 bg-zinc-800 rounded-xl text-xs font-bold">Filtrar</button>
                </form>

                <a
                    href={route('movimientos.export', { desde, hasta, tipo })}
                    className="px-4 py-2 bg-emerald-950 border border-[#00E676] text-[#00E676] rounded-xl text-xs font-bold flex items-center gap-2"
                >
                    <Download size={15} /> Exportar a Excel (.xlsx)
                </a>
            </div>

            {/* Modal de edición auditada */}
            {auditando && (
                <form onSubmit={guardarConAuditoria} className="bg-zinc-900 border border-amber-500/60 rounded-2xl p-5 mb-6 space-y-3">
                    <h4 className="text-sm font-bold text-amber-400 flex items-center gap-2">
                        <Lock size={15} /> Modificación Auditada del Movimiento #{auditando.id}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <input
                            type="number"
                            step="0.01"
                            value={editForm.data.monto}
                            onChange={(e) => editForm.setData('monto', e.target.value)}
                            className="bg-black border-zinc-700 rounded-xl text-sm text-white"
                            required
                        />
                        <input
                            type="text"
                            placeholder="Descripción"
                            value={editForm.data.descripcion}
                            onChange={(e) => editForm.setData('descripcion', e.target.value)}
                            className="bg-black border-zinc-700 rounded-xl text-sm text-white"
                        />
                        <input
                            type="text"
                            placeholder="Motivo obligatorio de auditoría (mín. 10 caracteres)"
                            value={editForm.data.motivo_obligatorio}
                            onChange={(e) => editForm.setData('motivo_obligatorio', e.target.value)}
                            className="bg-black border-amber-500 rounded-xl text-sm text-white"
                            required
                        />
                    </div>
                    <div className="flex gap-2">
                        <button className="px-4 py-2 bg-amber-500 text-black font-bold text-xs rounded-xl">Guardar y Auditar</button>
                        <button type="button" onClick={() => setAuditando(null)} className="px-4 py-2 bg-zinc-800 text-xs rounded-xl">Cancelar</button>
                    </div>
                </form>
            )}

            {/* Tabla */}
            <div className="bg-[#111715] border border-emerald-950/80 rounded-2xl overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-zinc-900 text-zinc-400 text-xs uppercase">
                        <tr>
                            <th className="p-4">Fecha</th>
                            <th className="p-4">Cliente</th>
                            <th className="p-4">Tipo</th>
                            <th className="p-4">Monto</th>
                            <th className="p-4">Referencia</th>
                            <th className="p-4">Auditorías</th>
                            {isAdmin && <th className="p-4">Acción</th>}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800">
                        {movimientos.data.map((m) => (
                            <tr key={m.id}>
                                <td className="p-4 text-xs text-zinc-400">{new Date(m.fecha_movimiento).toLocaleString()}</td>
                                <td className="p-4 font-semibold">{m.cliente?.codigo_usuario} - {m.cliente?.nombre_completo}</td>
                                <td className="p-4 uppercase text-xs font-bold text-[#00E676]">{m.tipo}</td>
                                <td className="p-4 font-black">Bs {m.monto}</td>
                                <td className="p-4 text-xs text-zinc-400">{m.referencia_externa || '-'}</td>
                                <td className="p-4 text-xs text-zinc-400">{m.auditorias?.length || 1} evento(s)</td>
                                {isAdmin && (
                                    <td className="p-4">
                                        <button onClick={() => abrirAuditoria(m)} className="text-xs text-amber-400 hover:underline font-semibold">
                                            Corregir con auditoría
                                        </button>
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AuthenticatedLayout>
    );
}