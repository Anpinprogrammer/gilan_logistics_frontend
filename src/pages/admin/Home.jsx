import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useSWR from 'swr';
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  Package, CheckCircle2, Clock, XCircle, DollarSign,
  CreditCard, Percent, BarChart2, AlertTriangle, Users,
  Bike, Plus, RefreshCw, ArrowRight, TrendingUp,
  ClipboardCheck, Bell, Activity,
} from 'lucide-react';
import clienteAxios from '../../config/axios';
import KPICard from '../../components/dashboard/KPICard';

// ─── Helpers ───────────────────────────────────────────────────────────────

const COP = (v) =>
  Number(v).toLocaleString('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 });

const ESTADO_COLOR = {
  'entregado':           { bg: 'bg-green-100',  text: 'text-green-700',  dot: '#22c55e' },
  'pendiente por recoger':{ bg: 'bg-yellow-100', text: 'text-yellow-700', dot: '#eab308' },
  'en bodega':           { bg: 'bg-orange-100', text: 'text-orange-700', dot: '#f97316' },
  'en ruta':             { bg: 'bg-blue-100',   text: 'text-blue-700',   dot: '#3b82f6' },
  'rechazado':           { bg: 'bg-red-100',    text: 'text-red-700',    dot: '#ef4444' },
};

const BadgeEstado = ({ estado }) => {
  const s = ESTADO_COLOR[estado] ?? { bg: 'bg-gray-100', text: 'text-gray-600' };
  return (
    <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full ${s.bg} ${s.text}`}>
      {estado}
    </span>
  );
};

const EmptyChart = ({ msg = 'Sin datos para este período' }) => (
  <div className="flex flex-col items-center justify-center h-full gap-2 text-gray-300">
    <BarChart2 size={32} strokeWidth={1.5} />
    <p className="text-sm">{msg}</p>
  </div>
);

const tooltipStyle = {
  fontSize: 12,
  borderRadius: 10,
  border: 'none',
  boxShadow: '0 4px 20px rgba(0,0,0,.12)',
  padding: '8px 12px',
};

// ─── Hook ──────────────────────────────────────────────────────────────────

const useDashboard = (periodo) => {
  const fetcher = (url) => clienteAxios(url, { withCredentials: true }).then(r => r.data);
  return useSWR(`/dashboard/resumen?periodo=${periodo}`, fetcher, {
    refreshInterval: 60_000,
    revalidateOnFocus: false,
  });
};

// ─── Sub-components ────────────────────────────────────────────────────────

const Spinner = () => (
  <div className="flex items-center justify-center py-20">
    <div className="w-9 h-9 border-[3px] border-[#15B9D5] border-t-transparent rounded-full animate-spin" />
  </div>
);

const Card = ({ children, className = '' }) => (
  <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden ${className}`} >
    {children}
  </div>
);

const CardHeader = ({ titulo, icono: Icono, extra }) => (
  <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-50">
    <div className="flex items-center gap-2">
      {Icono && <Icono size={14} className="text-gray-400" />}
      <span className="text-sm font-semibold text-gray-700">{titulo}</span>
    </div>
    {extra}
  </div>
);

// ─── Period selector ──────────────────────────────────────────────────────

const PERIODOS = [
  { key: 'hoy',    label: 'Hoy' },
  { key: 'semana', label: '7 días' },
  { key: 'mes',    label: 'Este mes' },
];

// ─── Main Component ────────────────────────────────────────────────────────

export default function Home() {
  const [periodo, setPeriodo] = useState('hoy');
  const navigate = useNavigate();
  const { data, isLoading, error, mutate } = useDashboard(periodo);

  const kpis     = data?.kpis;
  const graficos = data?.graficos;
  const alertas  = data?.alertas;
  const actividad = data?.actividadReciente ?? [];

  const totalAlertas = alertas
    ? alertas.clientesPendientes + alertas.rechazadosHoy + alertas.mensajerosConPendientes
    : 0;

  const totalDomisDistribucion = (graficos?.distribucionEstado ?? []).reduce((s, e) => s + e.value, 0);

  return (
    <div className="min-h-full bg-[#f8fafc] p-6 space-y-5">

      {/* ── Header ────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Dashboard</h1>
          <p className="text-sm text-gray-400 mt-0.5">Gilan Logistics · vista operacional en tiempo real</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            {PERIODOS.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setPeriodo(key)}
                className={`px-4 py-2 text-sm font-medium transition-all ${
                  periodo === key
                    ? 'bg-[#15B9D5] text-white'
                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            onClick={() => mutate()}
            title="Actualizar"
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-white border border-gray-200 shadow-sm text-gray-400 hover:text-[#15B9D5] hover:border-[#15B9D5] transition-all cursor-pointer"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* ── Error ─────────────────────────────────────────────────────── */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700 flex items-center gap-2">
          <AlertTriangle size={16} />
          No se pudo cargar el dashboard. Verifica que el backend esté corriendo.
        </div>
      )}

      {isLoading ? <Spinner /> : (
        <>
          {/* ── KPIs ──────────────────────────────────────────────────── */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <KPICard titulo="Total Domicilios" valor={kpis?.totalDomis.valor ?? 0}   cambio={kpis?.totalDomis.cambio}  icono={Package}      iconoBg="bg-[#15B9D5]/10" iconoColor="text-[#15B9D5]"    descripcion="vs período anterior" />
            <KPICard titulo="Entregados"        valor={kpis?.entregados.valor ?? 0}   cambio={kpis?.entregados.cambio}  icono={CheckCircle2} iconoBg="bg-green-100"     iconoColor="text-green-600"    descripcion="domicilios completados" />
            <KPICard titulo="Pendientes"         valor={kpis?.pendientes.valor ?? 0}   cambio={kpis?.pendientes.cambio}  icono={Clock}        iconoBg="bg-orange-100"    iconoColor="text-orange-500"   invertirCambio descripcion="en proceso o por recoger" />
            <KPICard titulo="Rechazados"         valor={kpis?.rechazados.valor ?? 0}   cambio={kpis?.rechazados.cambio}  icono={XCircle}      iconoBg="bg-red-100"       iconoColor="text-red-500"      invertirCambio descripcion="no entregados" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <KPICard titulo="Ingresos"        valor={COP(kpis?.ingresos.valor ?? 0)}  cambio={kpis?.ingresos.cambio}    icono={DollarSign}  iconoBg="bg-indigo-100"  iconoColor="text-indigo-600" descripcion="de domicilios entregados" />
            <KPICard titulo="Por Cobrar"       valor={COP(kpis?.porCobrar.valor ?? 0)} cambio={null}                      icono={CreditCard}  iconoBg="bg-yellow-100"  iconoColor="text-yellow-600" descripcion="sin cuadre de cliente" />
            <KPICard titulo="Tasa de Entrega"  valor={`${kpis?.tasaEntrega.valor ?? 0}%`} cambio={kpis?.tasaEntrega.cambio} icono={Percent}   iconoBg="bg-teal-100"    iconoColor="text-teal-600"   descripcion="entregados / total" />
            <KPICard titulo="Promedio / Domi"  valor={COP(kpis?.promedio.valor ?? 0)}  cambio={kpis?.promedio.cambio}     icono={TrendingUp}  iconoBg="bg-violet-100"  iconoColor="text-violet-600" descripcion="valor medio entregado" />
          </div>

          {/* ── Main row: Pie · Alertas · Acciones ────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

            {/* Distribución — donut */}
            <Card>
              <CardHeader titulo="Distribución de Estado" icono={Package}
                extra={
                  totalDomisDistribucion > 0 && (
                    <span className="text-xs font-semibold text-gray-400">{totalDomisDistribucion} total</span>
                  )
                }
              />
              <div className="p-5">
                {graficos?.distribucionEstado?.length ? (
                  <>
                    <div className="relative h-52">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={graficos.distribucionEstado}
                            cx="50%"
                            cy="50%"
                            innerRadius="52%"
                            outerRadius="78%"
                            paddingAngle={3}
                            dataKey="value"
                            strokeWidth={0}
                          >
                            {graficos.distribucionEstado.map((e) => (
                              <Cell key={e.name} fill={e.color} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={tooltipStyle} />
                        </PieChart>
                      </ResponsiveContainer>
                      {/* Center label */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <p className="text-2xl font-bold text-gray-900 leading-none">{totalDomisDistribucion}</p>
                        <p className="text-xs text-gray-400 mt-1">domicilios</p>
                      </div>
                    </div>

                    {/* Custom legend */}
                    <div className="mt-4 space-y-2">
                      {graficos.distribucionEstado.map((e) => {
                        const pct = totalDomisDistribucion > 0
                          ? Math.round((e.value / totalDomisDistribucion) * 100)
                          : 0;
                        return (
                          <div key={e.name} className="flex items-center gap-2.5">
                            <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: e.color }} />
                            <span className="text-xs text-gray-600 flex-1 truncate">{e.name}</span>
                            <span className="text-xs font-bold text-gray-500">{e.value}</span>
                            <span className="text-xs text-gray-400 w-8 text-right">{pct}%</span>
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <div className="h-52"><EmptyChart /></div>
                )}
              </div>
            </Card>

            {/* Mensajeros */}
            <Card>
              <CardHeader titulo="Rendimiento por Mensajero" icono={Bike} />
              <div className="p-5 h-56">
                {graficos?.mensajeros?.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={graficos.mensajeros}
                      layout="vertical"
                      margin={{ top: 0, right: 12, left: 0, bottom: 0 }}
                      barGap={2}
                    >
                      <XAxis type="number" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} allowDecimals={false} />
                      <YAxis dataKey="nombre" type="category" tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} width={88} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="entregados" name="Entregados" fill="#22c55e" radius={[0, 4, 4, 0]} maxBarSize={9} />
                      <Bar dataKey="pendientes" name="Pendientes" fill="#15B9D5" radius={[0, 4, 4, 0]} maxBarSize={9} />
                      <Bar dataKey="rechazados" name="Rechazados" fill="#ef4444" radius={[0, 4, 4, 0]} maxBarSize={9} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyChart msg="Sin actividad de mensajeros en este período" />
                )}
              </div>
            </Card>

            {/* Acciones rápidas */}
            <Card>
              <CardHeader titulo="Acciones Rápidas" icono={ClipboardCheck} />
              <div className="p-4 space-y-2">
                <AccionBtn label="Crear domicilio"       icono={Plus}          color="bg-[#15B9D5] hover:bg-[#0fa8c2] text-white shadow-sm"  onClick={() => navigate('/admin/domis', { state: { openModal: true } })} />
                <AccionBtn label="Ver domicilios"        icono={Package}       color="bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-100" onClick={() => navigate('/admin/domis')} />
                <AccionBtn label="Cuadre de clientes"    icono={ClipboardCheck} color="bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-100" onClick={() => navigate('/admin/cuadres')} />
                <AccionBtn label="Cuadre de mensajeros"  icono={Bike}          color="bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-100" onClick={() => navigate('/admin/cuadres/mensajeros')} />
                <AccionBtn label="Gestionar clientes"    icono={Users}         color="bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-100" onClick={() => navigate('/admin/clientes')} />
                <AccionBtn label="Gestionar mensajeros"  icono={Bike}          color="bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-100" onClick={() => navigate('/admin/mensajeros')} />
              </div>
            </Card>
          </div>

          {/* ── Actividad Reciente ────────────────────────────────────── 
          {actividad.length > 0 && (
            <Card>
              <CardHeader titulo="Actividad Reciente" icono={Activity}
                extra={<span className="text-xs text-gray-400">{actividad.length} registro(s)</span>}
              />
              <div className="divide-y divide-gray-50">
                {actividad.map((d, i) => (
                  <div key={i} className="grid grid-cols-[1fr_1fr_auto] items-center gap-4 px-5 py-3 hover:bg-gray-50/60 transition-colors">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">{d.cliente}</p>
                      <p className="text-xs text-gray-400 font-mono mt-0.5">{d.noDomi}</p>
                    </div>
                    <p className="text-xs text-gray-500 truncate">{d.mensajero}</p>
                    <BadgeEstado estado={d.estado} />
                  </div>
                ))}
              </div>
            </Card>
          )}
            */}
        </>
      )}
    </div>
  );
}

// ─── Small helpers ─────────────────────────────────────────────────────────

const ALERT_COLORS = {
  yellow: { bg: 'bg-yellow-50', border: 'border-yellow-200', icon: 'text-yellow-500' },
  red:    { bg: 'bg-red-50',    border: 'border-red-200',    icon: 'text-red-500'    },
  blue:   { bg: 'bg-blue-50',   border: 'border-blue-200',   icon: 'text-blue-500'   },
};

const AlertItem = ({ color, icono: Icono, titulo, sub, onClick }) => {
  const c = ALERT_COLORS[color];
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-start gap-3 p-3 rounded-xl border ${c.bg} ${c.border} text-left hover:opacity-80 transition-opacity`}
    >
      <Icono size={15} className={`${c.icon} shrink-0 mt-0.5`} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-gray-800">{titulo}</p>
        <p className="text-xs text-gray-500 mt-0.5">{sub}</p>
      </div>
      <ArrowRight size={13} className="text-gray-400 shrink-0 mt-0.5" />
    </button>
  );
};

const AccionBtn = ({ label, icono: Icono, color, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-medium text-sm transition-all ${color}`}
  >
    <Icono size={14} />
    {label}
    <ArrowRight size={12} className="ml-auto opacity-50" />
  </button>
);