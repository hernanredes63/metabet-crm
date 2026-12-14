import { Head, useForm } from '@inertiajs/react';
import { ShieldCheck, Lock, Mail } from 'lucide-react';

export default function Login({ status }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    const autocompletar = (email) => {
        setData({ email, password: 'Metabet2026*', remember: true });
    };

    return (
        <div className="min-h-screen bg-[#0A0D0C] text-white flex items-center justify-center p-4 font-sans">
            <Head title="Acceso - METABET CRM" />

            <div className="w-full max-w-md bg-[#111715] border border-emerald-950/90 rounded-3xl p-8 shadow-2xl">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-3.5 h-10 bg-[#00E676] rounded-sm" />
                    <div>
                        <h1 className="font-black text-2xl tracking-widest leading-none">
                            META<span className="text-[#00E676]">BET</span>
                        </h1>
                        <span className="text-xs uppercase tracking-widest text-zinc-400">
                            CRM Deportivo &amp; Juego Responsable
                        </span>
                    </div>
                </div>

                {status && (
                    <div className="mb-4 text-xs font-medium text-[#00E676] bg-emerald-950/60 p-3 rounded-xl border border-[#00E676]/40">
                        {status}
                    </div>
                )}

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold uppercase text-zinc-400 mb-1.5">Correo Corporativo</label>
                        <div className="relative">
                            <Mail size={16} className="absolute left-3.5 top-3 text-zinc-500" />
                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="w-full pl-10 bg-zinc-900 border-zinc-800 focus:border-[#00E676] focus:ring-[#00E676] rounded-xl text-sm text-white"
                                placeholder="admin@metabet.bo"
                                required
                            />
                        </div>
                        {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-bold uppercase text-zinc-400 mb-1.5">Contraseña</label>
                        <div className="relative">
                            <Lock size={16} className="absolute left-3.5 top-3 text-zinc-500" />
                            <input
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                className="w-full pl-10 bg-zinc-900 border-zinc-800 focus:border-[#00E676] focus:ring-[#00E676] rounded-xl text-sm text-white"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                        {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password}</p>}
                    </div>

                    <button
                        disabled={processing}
                        className="w-full py-3 bg-[#00E676] hover:bg-emerald-400 text-black font-black text-sm uppercase tracking-wider rounded-xl transition shadow-lg shadow-[#00E676]/20"
                    >
                        Ingresar al Sistema
                    </button>
                </form>

                {/* Accesos rápidos de demostración */}
                <div className="mt-6 pt-5 border-t border-zinc-800/80">
                    <p className="text-[11px] uppercase tracking-wider text-zinc-500 font-bold mb-2.5 flex items-center gap-1.5">
                        <ShieldCheck size={14} className="text-[#00E676]" /> Perfiles de Demostración
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            onClick={() => autocompletar('admin@metabet.bo')}
                            className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-left transition"
                        >
                            <span className="block text-xs font-bold text-[#00E676]">Administrador</span>
                            <span className="block text-[10px] text-zinc-400 truncate">admin@metabet.bo</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => autocompletar('operador@metabet.bo')}
                            className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-left transition"
                        >
                            <span className="block text-xs font-bold text-white">Operador</span>
                            <span className="block text-[10px] text-zinc-400 truncate">operador@metabet.bo</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}