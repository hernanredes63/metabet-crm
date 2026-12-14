import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { Users, UserCheck, UserX, UserPlus, Trophy, Clock, Activity } from 'lucide-react';

export default function Dashboard({ kpis, estadisticasMensuales, actividadReciente }) {
    const cards = [
        { label: 'Total Clientes', value: kpis.total_clientes, icon: Users, accent: 'text-white' },
        { label: 'Clientes Activos', value: kpis.activos, icon: UserCheck, accent: 'text-[#00E676]' },
        { label: 'Inactivos / Excluidos', value: kpis.inactivos, icon: UserX, accent: 'text-red-400' },
        { label: 'Nuevos del Mes', value: kpis.nuevos_mes, icon: UserPlus, accent: 'text-emerald-300' },
        { label: 'Premios Entregados', value: kpis.premios_entregados, icon: Trophy, accent: 'text-[#00E676]' },
        { label: 'Premios Pendientes', value: kpis.premios_pendientes, icon: Clock, accent: 'text-amber-400' },
    ];

    const maxMonto = Math.max(
        1,
        ...estadisticasMensuales.map((m) => Math.max(Number(m.total_recargas), Number(m.total_retiros)))
    );

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-black tracking-wide">DASHBOARD EJECUTIVO</h2>}>
            <Head title="Dashboard - METABET" />

            {/* Tarjetas KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                {cards.map((c) => {
                    const Icon = c.icon;
                    return (
                        <div key={c.label} className="bg-[#111715] border border-emerald-950/80 rounded-2xl p-5 flex items-center justify-between">
                            <div>
                                <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">{c.label}</p>
                                <p className={`text-3xl font-black mt-1 ${c.accent}`}>{c.value}</p>
                            </div>
                            <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800">
                                <Icon className={c.accent} size={24} />
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Gráfico estadístico mensual */}
                <div className="lg:col-span-2 bg-[#111715] border border-emerald-950/80 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-base">Estadísticas Mensuales (Recargas vs Retiros)</h3>
                        <div className="flex gap-4 text-xs">
                            <span className="flex items-center gap-1.5 text-[#00E676]">
                                <span className="w-2.5 h-2.5 rounded-full bg-[#00E676]" /> Recargas
                            </span>
                            <span className="flex items-center gap-1.5 text-zinc-400">
                                <span className="w-2.5 h-2.5 rounded-full bg-zinc-500" /> Retiros
                            </span>
                        </div>
                    </div>

                    <div className="space-y-5">
                        {estadisticasMensuales.length === 0 && (
                            <p className="text-sm text-zinc-500">Aún no existen movimientos registrados.</p>
                        )}
                        {estadisticasMensuales.map((item) => (
                            <div key={item.mes}>
                                <div className="flex justify-between text-xs mb-1.5">
                                    <span className="font-bold text-white">{item.mes}</span>
                                    <span className="text-zinc-400">
                                        Recargas: <strong className="text-[#00E676]">Bs {item.total_recargas}</strong> | Retiros: Bs {item.total_retiros}
                                    </span>
                                </div>
                                <div className="space-y-1.5">
                                    <div className="w-full bg-zinc-900 h-2.5 rounded-full overflow-hidden">
                                        <div
                                            className="bg-[#00E676] h-full rounded-full"
                                            style={{ width: `${(Number(item.total_recargas) / maxMonto) * 100}%` }}
                                        />
                                    </div>
                                    <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden">
                                        <div
                                            className="bg-zinc-500 h-full rounded-full"
                                            style={{ width: `${(Number(item.total_retiros) / maxMonto) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Historial de actividad */}
                <div className="bg-[#111715] border border-emerald-950/80 rounded-2xl p-6">
                    <h3 className="font-bold text-base mb-4 flex items-center gap-2">
                        <Activity size={18} className="text-[#00E676]" /> Actividad Reciente
                    </h3>
                    <div className="space-y-3">
                        {actividadReciente.map((act) => (
                            <div key={act.id} className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800/80 text-xs">
                                <div className="flex justify-between font-bold text-white">
                                    <span className="uppercase text-[#00E676]">{act.accion}</span>
                                    <span className="text-zinc-400">{act.usuario?.name}</span>
                                </div>
                                <p className="text-zinc-300 mt-1">{act.motivo_obligatorio}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}