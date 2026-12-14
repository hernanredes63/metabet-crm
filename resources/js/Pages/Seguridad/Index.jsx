import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm } from '@inertiajs/react';
import { ShieldCheck, UserPlus, Power } from 'lucide-react';

export default function SeguridadIndex({ usuarios, auditorias }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        rol: 'operador',
    });

    const crearUsuario = (e) => {
        e.preventDefault();
        post(route('seguridad.usuarios.store'), {
            onSuccess: () => reset(),
        });
    };

    const cambiarEstado = (id) => {
        router.patch(route('seguridad.usuarios.toggle', id));
    };

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-black tracking-wide">SEGURIDAD, ROLES Y AUDITORÍA</h2>}>
            <Head title="Seguridad - METABET" />

            {/* Formulario alta de personal */}
            <div className="bg-[#111715] border border-emerald-950/80 rounded-2xl p-6 mb-6">
                <h3 className="font-bold text-sm uppercase text-[#00E676] mb-4 flex items-center gap-2">
                    <UserPlus size={16} /> Registrar Nuevo Administrador u Operador
                </h3>
                <form onSubmit={crearUsuario} className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <input
                        type="text"
                        placeholder="Nombre completo"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        className="bg-zinc-900 border-zinc-800 rounded-xl text-sm text-white"
                        required
                    />
                    <input
                        type="email"
                        placeholder="Correo corporativo"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        className="bg-zinc-900 border-zinc-800 rounded-xl text-sm text-white"
                        required
                    />
                    <input
                        type="password"
                        placeholder="Contraseña (mín. 8 caracteres)"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        className="bg-zinc-900 border-zinc-800 rounded-xl text-sm text-white"
                        required
                    />
                    <select
                        value={data.rol}
                        onChange={(e) => setData('rol', e.target.value)}
                        className="bg-zinc-900 border-zinc-800 rounded-xl text-sm text-white"
                    >
                        <option value="operador">Rol: Operador</option>
                        <option value="admin">Rol: Administrador</option>
                    </select>
                    <button
                        disabled={processing}
                        className="bg-[#00E676] text-black font-bold text-sm rounded-xl py-2.5 hover:bg-emerald-400 transition"
                    >
                        Crear Acceso
                    </button>
                </form>
                {Object.values(errors).length > 0 && (
                    <p className="text-xs text-red-400 mt-2">{Object.values(errors)[0]}</p>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Lista de usuarios */}
                <div className="bg-[#111715] border border-emerald-950/80 rounded-2xl p-6">
                    <h3 className="font-bold text-sm uppercase text-[#00E676] mb-4 flex items-center gap-2">
                        <ShieldCheck size={16} /> Control de Accesos y Roles
                    </h3>
                    <div className="space-y-3">
                        {usuarios.map((u) => (
                            <div key={u.id} className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between gap-2">
                                <div>
                                    <p className="font-bold text-sm text-white">{u.name}</p>
                                    <p className="text-xs text-zinc-400">{u.email}</p>
                                    <div className="flex gap-2 mt-2">
                                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-950 text-[#00E676]">
                                            {u.rol}
                                        </span>
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                            u.activo ? 'bg-zinc-800 text-zinc-300' : 'bg-red-950 text-red-400'
                                        }`}>
                                            {u.activo ? 'Activo' : 'Suspendido'}
                                        </span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => cambiarEstado(u.id)}
                                    title="Activar / Suspender acceso"
                                    className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                                >
                                    <Power size={15} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bitácora inmutable */}
                <div className="lg:col-span-2 bg-[#111715] border border-emerald-950/80 rounded-2xl p-6">
                    <h3 className="font-bold text-sm uppercase mb-4">Bitácora Inmutable de Acciones y Cambios</h3>
                    <div className="space-y-3">
                        {auditorias.map((a) => (
                            <div key={a.id} className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs">
                                <div className="flex justify-between font-bold">
                                    <span className="uppercase text-[#00E676]">
                                        {a.accion} — Movimiento #{a.movimiento_id} ({a.movimiento?.cliente?.codigo_usuario})
                                    </span>
                                    <span className="text-zinc-400">{new Date(a.created_at).toLocaleString()}</span>
                                </div>
                                <p className="text-white mt-1">Motivo: {a.motivo_obligatorio}</p>
                                <p className="text-zinc-400 mt-1">
                                    Responsable: <strong>{a.usuario?.name}</strong> | IP: {a.ip_origen}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}