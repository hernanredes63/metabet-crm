import { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Search, UserPlus, ShieldAlert } from 'lucide-react';

export default function ClientesIndex({ clientes, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [estado, setEstado] = useState(filters.estado || '');
    const [editando, setEditando] = useState(null);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        codigo_usuario: '',
        nombre_completo: '',
        celular: '',
        fecha_nacimiento: '',
        estado_cuenta: 'activo',
        canal_preferido: 'whatsapp',
        consentimiento_comunicaciones: true,
        observaciones: '',
    });

    const submitNuevo = (e) => {
        e.preventDefault();
        post(route('clientes.store'), { onSuccess: () => reset() });
    };

    const abrirEdicion = (c) => {
        setEditando(c);
        setData({
            codigo_usuario: c.codigo_usuario,
            nombre_completo: c.nombre_completo,
            celular: c.celular,
            fecha_nacimiento: c.fecha_nacimiento?.slice(0, 10) || '',
            estado_cuenta: c.estado_cuenta,
            canal_preferido: c.canal_preferido,
            consentimiento_comunicaciones: c.consentimiento_comunicaciones,
            observaciones: c.observaciones || '',
        });
    };

    const submitEdicion = (e) => {
        e.preventDefault();
        put(route('clientes.update', editando.id), {
            onSuccess: () => {
                setEditando(null);
                reset();
            },
        });
    };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-black tracking-wide">GESTIÓN DE CLIENTES</h2>}>
            <Head title="Clientes - METABET" />

            {/* Formulario Registro / Edición */}
            <div className="bg-[#111715] border border-emerald-950/80 rounded-2xl p-6 mb-6">
                <h3 className="font-bold text-sm uppercase tracking-wider text-[#00E676] mb-4 flex items-center gap-2">
                    <UserPlus size={16} /> {editando ? `Editando: ${editando.codigo_usuario}` : 'Registrar Nuevo Cliente (+18)'}
                </h3>

                <form onSubmit={editando ? submitEdicion : submitNuevo} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {!editando && (
                        <input
                            type="text"
                            placeholder="Código (ej. MB-1005)"
                            value={data.codigo_usuario}
                            onChange={(e) => setData('codigo_usuario', e.target.value)}
                            className="bg-zinc-900 border-zinc-800 rounded-xl text-sm text-white"
                            required
                        />
                    )}
                    <input
                        type="text"
                        placeholder="Nombre completo"
                        value={data.nombre_completo}
                        onChange={(e) => setData('nombre_completo', e.target.value)}
                        className="bg-zinc-900 border-zinc-800 rounded-xl text-sm text-white"
                        required
                    />
                    <input
                        type="text"
                        placeholder="Celular (+591...)"
                        value={data.celular}
                        onChange={(e) => setData('celular', e.target.value)}
                        className="bg-zinc-900 border-zinc-800 rounded-xl text-sm text-white"
                        required
                    />
                    {!editando ? (
                        <div>
                            <input
                                type="date"
                                value={data.fecha_nacimiento}
                                onChange={(e) => setData('fecha_nacimiento', e.target.value)}
                                className="w-full bg-zinc-900 border-zinc-800 rounded-xl text-sm text-white"
                                required
                            />
                            <span className="text-[10px] text-zinc-400">Fecha nacimiento (Obligatorio +18)</span>
                        </div>
                    ) : (
                        <select
                            value={data.estado_cuenta}
                            onChange={(e) => setData('estado_cuenta', e.target.value)}
                            className="bg-zinc-900 border-zinc-800 rounded-xl text-sm text-white"
                        >
                            <option value="activo">Activo</option>
                            <option value="inactivo">Inactivo</option>
                            <option value="autoexcluido">Autoexcluido (Juego Responsable)</option>
                        </select>
                    )}

                    <select
                        value={data.canal_preferido}
                        onChange={(e) => setData('canal_preferido', e.target.value)}
                        className="bg-zinc-900 border-zinc-800 rounded-xl text-sm text-white"
                    >
                        <option value="whatsapp">Preferencia: WhatsApp</option>
                        <option value="sms">Preferencia: SMS</option>
                        <option value="ninguno">Sin comunicaciones</option>
                    </select>

                    <label className="flex items-center gap-2 text-xs text-zinc-300 bg-zinc-900 px-3 rounded-xl border border-zinc-800">
                        <input
                            type="checkbox"
                            checked={data.consentimiento_comunicaciones}
                            onChange={(e) => setData('consentimiento_comunicaciones', e.target.checked)}
                            className="rounded text-[#00E676]"
                        />
                        Consentimiento verificable
                    </label>

                    <input
                        type="text"
                        placeholder="Observaciones del administrador"
                        value={data.observaciones}
                        onChange={(e) => setData('observaciones', e.target.value)}
                        className="md:col-span-2 bg-zinc-900 border-zinc-800 rounded-xl text-sm text-white"
                    />

                    <div className="md:col-span-4 flex gap-3">
                        <button
                            disabled={processing}
                            className="px-5 py-2.5 bg-[#00E676] text-black font-bold text-sm rounded-xl hover:bg-emerald-400 transition"
                        >
                            {editando ? 'Guardar Cambios' : 'Registrar Cliente'}
                        </button>
                        {editando && (
                            <button
                                type="button"
                                onClick={() => { setEditando(null); reset(); }}
                                className="px-4 py-2.5 bg-zinc-800 text-white text-sm rounded-xl"
                            >
                                Cancelar
                            </button>
                        )}
                    </div>
                </form>

                {Object.values(errors).length > 0 && (
                    <div className="mt-3 p-3 rounded-xl bg-red-950/60 border border-red-500 text-red-300 text-xs flex items-center gap-2">
                        <ShieldAlert size={16} /> {Object.values(errors)[0]}
                    </div>
                )}
            </div>

            {/* Segmentación Rápida + Buscador */}
            <div className="flex flex-wrap gap-2 mb-4">
                {[
                    { key: '', label: 'Todos' },
                    { key: 'activos', label: 'Activos' },
                    { key: 'nuevos', label: 'Nuevos (15d)' },
                    { key: 'inactivos_30d', label: 'Inactivos +30d (Análisis)' },
                    { key: 'cumpleanos', label: 'Cumpleaños del Mes' },
                    { key: 'autoexcluidos', label: 'Autoexcluidos' },
                ].map((seg) => (
                    <button
                        key={seg.key}
                        type="button"
                        onClick={() => {
                            setEstado(seg.key);
                            router.get(route('clientes.index'), { search, segmento: seg.key }, { preserveState: true });
                        }}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                            (filters.segmento || '') === seg.key
                                ? 'bg-[#00E676] text-black'
                                : 'bg-[#111715] text-zinc-300 border border-emerald-950 hover:border-[#00E676]/50'
                        }`}
                    >
                        {seg.label}
                    </button>
                ))}
            </div>

            <form onSubmit={(e) => { e.preventDefault(); router.get(route('clientes.index'), { search, segmento: filters.segmento }, { preserveState: true }); }} className="flex gap-3 mb-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-2.5 text-zinc-500" size={18} />
                    <input
                        type="text"
                        placeholder="Buscar por nombre, código o celular..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-10 bg-[#111715] border-emerald-950 rounded-xl text-sm text-white"
                    />
                </div>
                <button className="px-5 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-xl text-sm font-semibold">Buscar</button>
            </form>

            {/* Tabla Responsiva */}
            <div className="bg-[#111715] border border-emerald-950/80 rounded-2xl overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-zinc-900/90 text-zinc-400 text-xs uppercase">
                        <tr>
                            <th className="p-4">Código</th>
                            <th className="p-4">Cliente</th>
                            <th className="p-4">Celular</th>
                            <th className="p-4">Registro</th>
                            <th className="p-4">Estado</th>
                            <th className="p-4">Comunicaciones</th>
                            <th className="p-4">Observaciones</th>
                            <th className="p-4">Acción</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/80">
                        {clientes.data.map((c) => (
                            <tr key={c.id} className="hover:bg-zinc-900/40">
                                <td className="p-4 font-bold">
                                    <Link href={route('clientes.show', c.id)} className="text-[#00E676] hover:underline">
                                        {c.codigo_usuario}
                                    </Link>
                                </td>
                                <td className="p-4 font-semibold">{c.nombre_completo} <span className="text-xs text-zinc-500">({c.edad} años)</span></td>
                                <td className="p-4 text-zinc-300">{c.celular}</td>
                                <td className="p-4 text-zinc-400">{c.fecha_registro?.slice(0, 10)}</td>
                                <td className="p-4">
                                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                                        c.estado_cuenta === 'activo' ? 'bg-emerald-950 text-[#00E676]' :
                                        c.estado_cuenta === 'autoexcluido' ? 'bg-red-950 text-red-400' : 'bg-zinc-800 text-zinc-400'
                                    }`}>
                                        {c.estado_cuenta}
                                    </span>
                                </td>
                                <td className="p-4 text-xs">
                                    {c.consentimiento_comunicaciones ? `Autorizado (${c.canal_preferido})` : 'Sin consentimiento'}
                                </td>
                                <td className="p-4 text-xs text-zinc-400 max-w-xs truncate">{c.observaciones || '-'}</td>
                                <td className="p-4">
                                    <button onClick={() => abrirEdicion(c)} className="text-xs font-bold text-[#00E676] hover:underline">
                                        Editar
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AuthenticatedLayout>
    );
}