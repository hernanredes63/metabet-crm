import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    LayoutDashboard, Users, ArrowLeftRight, Trophy,
    MessageSquare, ShieldCheck, LogOut, Menu, X
} from 'lucide-react';

export default function AuthenticatedLayout({ header, children }) {
    const { auth, flash } = usePage().props;
    const user = auth.user;
    const [mobileOpen, setMobileOpen] = useState(false);

    const navItems = [
        { name: 'Dashboard', href: route('dashboard'), active: route().current('dashboard'), icon: LayoutDashboard },
        { name: 'Clientes', href: route('clientes.index'), active: route().current('clientes.*'), icon: Users },
        { name: 'Historial y Excel', href: route('movimientos.index'), active: route().current('movimientos.*'), icon: ArrowLeftRight },
        { name: 'Premios y Sorteos', href: route('premios.index'), active: route().current('premios.*'), icon: Trophy },
        { name: 'Comunicaciones', href: route('comunicaciones.index'), active: route().current('comunicaciones.*'), icon: MessageSquare },
        ...(user.rol === 'admin'
            ? [{ name: 'Seguridad y Auditoría', href: route('seguridad.index'), active: route().current('seguridad.*'), icon: ShieldCheck }]
            : []),
    ];

    return (
        <div className="min-h-screen bg-[#0A0D0C] text-white flex flex-col md:flex-row font-sans">
            {/* Barra móvil superior */}
            <div className="md:hidden flex items-center justify-between px-4 py-3 bg-[#111715] border-b border-emerald-950">
                <span className="font-black tracking-wider text-lg">
                    META<span className="text-[#00E676]">BET</span>
                </span>
                <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 text-zinc-300">
                    {mobileOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {/* Menú lateral */}
            <aside className={`${mobileOpen ? 'block' : 'hidden'} md:flex md:w-64 md:flex-col bg-[#111715] border-r border-emerald-950/80 justify-between`}>
                <div>
                    <div className="hidden md:flex items-center gap-2 px-6 py-6 border-b border-emerald-950/60">
                        <div className="w-3 h-8 bg-[#00E676] rounded-sm" />
                        <div>
                            <h1 className="font-black text-xl tracking-widest leading-none">
                                META<span className="text-[#00E676]">BET</span>
                            </h1>
                            <span className="text-[10px] uppercase tracking-widest text-zinc-400">CRM Deportivo</span>
                        </div>
                    </div>

                    <nav className="p-4 space-y-1.5">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                                        item.active
                                            ? 'bg-[#00E676] text-black shadow-lg shadow-[#00E676]/20'
                                            : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                                    }`}
                                >
                                    <Icon size={18} />
                                    {item.name}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                <div className="p-4 border-t border-emerald-950/60">
                    <div className="mb-3 px-3">
                        <p className="text-sm font-bold text-white truncate">{user.name}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-emerald-950 text-[#00E676] border border-[#00E676]/30">
                            Rol: {user.rol}
                        </span>
                    </div>
                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-950/40 transition"
                    >
                        <LogOut size={16} /> Cerrar sesión
                    </Link>
                </div>
            </aside>

            {/* Contenido principal */}
            <main className="flex-1 flex flex-col min-w-0">
                {header && (
                    <header className="bg-[#0E1311] border-b border-emerald-950/60 px-6 py-4">
                        {header}
                    </header>
                )}

                <div className="p-4 md:p-8 flex-1">
                    {flash?.success && (
                        <div className="mb-6 px-4 py-3 rounded-xl bg-emerald-950/80 border border-[#00E676] text-[#00E676] text-sm font-medium">
                            {flash.success}
                        </div>
                    )}
                    {children}
                </div>
            </main>
        </div>
    );
}