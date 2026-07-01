import { useState, useEffect, useCallback } from 'react';
import {
  Download, FileSpreadsheet, ChevronDown, ChevronUp,
  Search, RefreshCw, ClipboardCheck, Package, AlertCircle,
  CheckCircle2, XCircle, Clock
} from 'lucide-react';
import * as XLSX from 'xlsx';
import clienteAxios from '../../../../config/axios';
import ModalCuadrarMensajero from './ModalCuadrarMensajero';
import { generarReciboCuadreMensajeroPDF } from '../../../../helpers/generarDesprendiblePDF';

const cop = (v) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(v || 0);

const BadgeEstado = ({ estado }) => {
  const map = {
    cuadrado:      { label: 'Cuadrado',      cls: 'bg-green-100 text-green-800' },
    con_diferencia:{ label: 'Con diferencia', cls: 'bg-red-100 text-red-800' }
  };
  const s = map[estado] || { label: estado, cls: 'bg-gray-100 text-gray-700' };
  return <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${s.cls}`}>{s.label}</span>;
};

const CuadreMensajeros = () => {
  const [mensajeros, setMensajeros]     = useState([]);
  const [pendientes, setPendientes]     = useState([]);
  const [historial, setHistorial]       = useState([]);
  const [expandido, setExpandido]       = useState(null);
  const [busqueda, setBusqueda]         = useState('');
  const [filtroPeriodo, setFiltroPeriodo] = useState('todos');
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [cargando, setCargando]         = useState(true);
  const [modalEntrada, setModalEntrada] = useState(null);

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    try {
      const [resMens, resPend, resHist] = await Promise.all([
        clienteAxios.get('/mensajeros/listar-mensajeros', { withCredentials: true }),
        clienteAxios.get('/cuadre-mensajero/pendientes', { withCredentials: true }),
        clienteAxios.get('/cuadre-mensajero/historial', { withCredentials: true })
      ]);
      setMensajeros(resMens.data);
      setPendientes(resPend.data);
      setHistorial(resHist.data);
    } catch (err) {
      console.error(err);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => { cargarDatos(); }, [cargarDatos]);

  // Map pendientes by mensajero id for quick lookup
  const pendientesPorMensajero = new Map(
    pendientes.map(p => [p.mensajero._id.toString(), p])
  );

  // totalAEntregar: full valorDomi the courier must hand in (only where he collected cash)

  // Historial cuadres grouped by mensajero
  const historialPorMensajero = historial.reduce((acc, c) => {
    const id = c.mensajero?._id?.toString();
    if (!id) return acc;
    if (!acc[id]) acc[id] = [];
    acc[id].push(c);
    return acc;
  }, {});

  // Filtrar lista principal
  const filtrados = mensajeros.filter(m => {
    const q = busqueda.toLowerCase();
    const matchBusqueda = !q || m.nombres.toLowerCase().includes(q) || m.cedula?.toLowerCase().includes(q);
    const tienePendiente = pendientesPorMensajero.has(m._id.toString());
    if (filtroEstado === 'con_pendientes') return matchBusqueda && tienePendiente;
    if (filtroEstado === 'al_dia') return matchBusqueda && !tienePendiente;
    return matchBusqueda;
  });

  // Excel: resumen global
  const exportarExcelGlobal = () => {
    const filas = mensajeros.map(m => {
      const pend = pendientesPorMensajero.get(m._id.toString());
      return {
        Mensajero: m.nombres,
        Cedula: m.cedula,
        Domis_Completados: m.totalDomisCompletados,
        Domis_Pendientes: m.totalDomisPendientes,
        Ganancia_Esperada: m.totalGanancia,
        Total_Recibido: m.totalRecibido,
        Diferencia: m.diferencia,
        Domis_Por_Cuadrar: pend ? pend.totalDomis : 0,
        Dinero_A_Entregar_A_Gilan: pend ? pend.totalAEntregar : 0
      };
    });
    const ws = XLSX.utils.json_to_sheet(filas);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Resumen');
    // Second sheet: historial
    const filasHist = historial.map(c => ({
      Recibo: c.numeroRecibo,
      Mensajero: c.mensajero?.nombres || '',
      Fecha: c.fecha ? new Date(c.fecha).toLocaleDateString('es-CO', { timeZone: 'UTC' }) : '',
      Domis: c.domiciliosIncluidos?.length || 0,
      Esperado: c.totalGananciaEsperada,
      Entregado: c.totalEntregado,
      Diferencia: c.diferencia,
      Estado: c.estado
    }));
    const wsHist = XLSX.utils.json_to_sheet(filasHist);
    XLSX.utils.book_append_sheet(wb, wsHist, 'Historial');
    XLSX.writeFile(wb, `cuadre_mensajeros_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const exportarExcelMensajero = (m) => {
    const pend = pendientesPorMensajero.get(m._id.toString());
    const resumen = [{ ...m, domis_por_cuadrar: pend?.totalDomis || 0, dinero_a_entregar_a_Gilan: pend?.totalAEntregar || 0 }];
    const wsR = XLSX.utils.json_to_sheet(resumen);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, wsR, 'Resumen');
    if (pend?.domicilios?.length) {
      const wsDomis = XLSX.utils.json_to_sheet(pend.domicilios.map(d => ({
        Codigo: d.noDomi, Cliente: d.cliente,
        Fecha: d.fecha ? new Date(d.fecha).toLocaleDateString('es-CO', { timeZone: 'UTC' }) : '',
        Valor_Domi: d.valorDomi,
        Pago_Mensajero_70pct: d.pagoMensajero,
        Recibido_Por: d.recibidoPor,
        Cobrado_Por_Mensajero: d.cobradoPorMensajero ? 'Sí' : 'No'
      })));
      XLSX.utils.book_append_sheet(wb, wsDomis, 'Pendientes');
    }
    const cuadresM = historialPorMensajero[m._id.toString()] || [];
    if (cuadresM.length) {
      const wsH = XLSX.utils.json_to_sheet(cuadresM.map(c => ({
        Recibo: c.numeroRecibo,
        Fecha: c.fecha ? new Date(c.fecha).toLocaleDateString('es-CO', { timeZone: 'UTC' }) : '',
        Domis: c.domiciliosIncluidos?.length || 0,
        Esperado: c.totalGananciaEsperada,
        Entregado: c.totalEntregado,
        Diferencia: c.diferencia,
        Estado: c.estado
      })));
      XLSX.utils.book_append_sheet(wb, wsH, 'Historial');
    }
    XLSX.writeFile(wb, `mensajero_${m.nombres.replace(/ /g, '_')}.xlsx`);
  };

  if (cargando) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400">
        <RefreshCw size={22} className="animate-spin mr-2" /> Cargando datos...
      </div>
    );
  }

  return (
    <div className="p-1 bg-gray-50 rounded-xl space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-gray-200">
        <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-3">
          Cuadre de Mensajeros
          <span className="text-sm bg-[#15B9D5]/15 text-[#0e8fa3] px-3 py-1 rounded-full font-semibold">
            {mensajeros.length} mensajero(s)
          </span>
          {pendientes.length > 0 && (
            <span className="text-sm bg-orange-100 text-orange-700 px-3 py-1 rounded-full font-semibold">
              {pendientes.length} por cuadrar
            </span>
          )}
        </h1>
        <div className="flex items-center gap-2">
          <button onClick={cargarDatos} className="p-2 rounded-xl border border-gray-200 hover:bg-gray-100 text-gray-500 transition-colors" title="Actualizar">
            <RefreshCw size={16} />
          </button>
          <button onClick={exportarExcelGlobal} className="flex items-center gap-2 bg-[#15B9D5] hover:bg-[#0e9ab3] text-white px-4 py-2 rounded-xl font-semibold text-sm shadow-sm transition-colors">
            <FileSpreadsheet size={16} /> Exportar Excel
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            placeholder="Buscar mensajero o cédula..."
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#15B9D5] bg-white"
          />
        </div>
        <select
          value={filtroEstado}
          onChange={e => setFiltroEstado(e.target.value)}
          className="border border-gray-200 rounded-xl px-4 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#15B9D5]"
        >
          <option value="todos">Todos los mensajeros</option>
          <option value="con_pendientes">Con domis por cuadrar</option>
          <option value="al_dia">Al día (sin pendientes)</option>
        </select>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <th className="px-5 py-3.5 text-left">Mensajero</th>
                <th className="px-4 py-3.5 text-center">Completados</th>
                <th className="px-4 py-3.5 text-center">Pendientes</th>
                <th className="px-4 py-3.5 text-right">Ganancia Esperada</th>
                <th className="px-4 py-3.5 text-right">Total Recibido</th>
                <th className="px-4 py-3.5 text-right">Diferencia</th>
                <th className="px-4 py-3.5 text-center">Por Cuadrar</th>
                <th className="px-4 py-3.5 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtrados.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-gray-400 text-sm">
                    No se encontraron mensajeros.
                  </td>
                </tr>
              )}
              {filtrados.map((m) => {
                const pend = pendientesPorMensajero.get(m._id.toString());
                const isOpen = expandido === m._id;
                const dif = m.diferencia || 0;

                return [
                  <tr
                    key={m._id}
                    className={`hover:bg-gray-50 transition-colors ${isOpen ? 'bg-[#15B9D5]/5' : ''}`}
                  >
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-gray-900">{m.nombres}</div>
                      <div className="text-xs text-gray-500 mt-0.5">Cédula: {m.cedula}</div>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-flex items-center gap-1 text-green-700 font-semibold">
                        <CheckCircle2 size={13} /> {m.totalDomisCompletados || 0}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-flex items-center gap-1 text-orange-600 font-semibold">
                        <Clock size={13} /> {m.totalDomisPendientes || 0}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-medium text-gray-700">{cop(m.totalGanancia)}</td>
                    <td className="px-4 py-3.5 text-right font-medium text-gray-700">{cop(m.totalRecibido)}</td>
                    <td className="px-4 py-3.5 text-right">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        dif > 0 ? 'bg-green-100 text-green-800' :
                        dif < 0 ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {dif > 0 ? '+' : ''}{cop(dif)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      {pend ? (
                        <div className="flex flex-col items-center gap-0.5">
                          <span className="text-orange-600 font-bold text-sm">{pend.totalDomis}</span>
                          <span className="text-xs text-orange-500">{cop(pend.totalAEntregar)}</span>
                        </div>
                      ) : (
                        <span className="text-green-600 text-xs font-semibold flex items-center justify-center gap-1">
                          <CheckCircle2 size={13} /> Al día
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-center gap-2">
                        {pend && (
                          <button
                            onClick={() => setModalEntrada({ mensajero: m, ...pend })}
                            className="px-3 py-1.5 bg-[#15B9D5] hover:bg-[#0e9ab3] text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                            title="Cuadrar mensajero"
                          >
                            <ClipboardCheck size={13} /> Cuadrar
                          </button>
                        )}
                        <button
                          onClick={() => exportarExcelMensajero(m)}
                          className="p-1.5 text-gray-500 hover:text-[#15B9D5] hover:bg-[#15B9D5]/10 rounded-lg transition-colors"
                          title="Exportar Excel"
                        >
                          <Download size={15} />
                        </button>
                        <button
                          onClick={() => setExpandido(isOpen ? null : m._id)}
                          className="p-1.5 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                          title={isOpen ? 'Contraer' : 'Ver detalle'}
                        >
                          {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      </div>
                    </td>
                  </tr>,

                  isOpen && (
                    <tr key={`${m._id}-detail`}>
                      <td colSpan={8} className="bg-gray-50 border-t border-gray-200 p-0">
                        <div className="p-5 space-y-5">
                          {/* Pendientes de cuadre */}
                          {pend && pend.domicilios.length > 0 && (
                            <div>
                              <h4 className="text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                                <Package size={15} className="text-orange-500" />
                                Domicilios pendientes de cuadre ({pend.domicilios.length})
                              </h4>
                              <div className="bg-white rounded-xl border border-orange-100 overflow-hidden">
                                <table className="w-full text-xs">
                                  <thead>
                                    <tr className="bg-orange-50 text-gray-500 font-semibold uppercase">
                                      <th className="px-4 py-2 text-left">Código</th>
                                      <th className="px-4 py-2 text-left">Cliente</th>
                                      <th className="px-4 py-2 text-left">Fecha</th>
                                      <th className="px-4 py-2 text-left">Cobrado por</th>
                                      <th className="px-4 py-2 text-right">Valor domi</th>
                                      <th className="px-4 py-2 text-right">A entregar</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-orange-50">
                                    {pend.domicilios.map(d => (
                                      <tr key={d.noDomi} className={`hover:bg-orange-50/40 ${!d.cobradoPorMensajero ? 'opacity-50' : ''}`}>
                                        <td className="px-4 py-2 font-mono text-gray-700">{d.noDomi}</td>
                                        <td className="px-4 py-2 text-gray-700">{d.cliente}</td>
                                        <td className="px-4 py-2 text-gray-500">
                                          {d.fecha ? new Date(d.fecha).toLocaleDateString('es-CO', { timeZone: 'UTC' }) : '—'}
                                        </td>
                                        <td className="px-4 py-2">
                                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                                            d.cobradoPorMensajero
                                              ? 'bg-orange-100 text-orange-800'
                                              : d.recibidoPor === 'Sin registrar'
                                              ? 'bg-gray-100 text-gray-500'
                                              : 'bg-blue-100 text-blue-700'
                                          }`}>
                                            {d.recibidoPor}
                                          </span>
                                        </td>
                                        <td className="px-4 py-2 text-right text-gray-700">{cop(d.valorDomi)}</td>
                                        <td className="px-4 py-2 text-right font-semibold text-[#15B9D5]">
                                          {d.cobradoPorMensajero ? cop(d.valorDomi) : <span className="text-gray-300">—</span>}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                  <tfoot>
                                    <tr className="bg-orange-50 font-bold">
                                      <td colSpan={5} className="px-4 py-2 text-right text-gray-700">Total a entregar a Gilan:</td>
                                      <td className="px-4 py-2 text-right text-[#15B9D5]">{cop(pend.totalAEntregar)}</td>
                                    </tr>
                                  </tfoot>
                                </table>
                              </div>
                            </div>
                          )}

                          {/* Historial de cuadres del mensajero */}
                          {(historialPorMensajero[m._id.toString()] || []).length > 0 && (
                            <div>
                              <h4 className="text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                                <ClipboardCheck size={15} className="text-[#15B9D5]" />
                                Cuadres históricos ({historialPorMensajero[m._id.toString()].length})
                              </h4>
                              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                                <table className="w-full text-xs">
                                  <thead>
                                    <tr className="bg-gray-50 text-gray-500 font-semibold uppercase">
                                      <th className="px-4 py-2 text-left">Recibo</th>
                                      <th className="px-4 py-2 text-left">Fecha</th>
                                      <th className="px-4 py-2 text-center">Domis</th>
                                      <th className="px-4 py-2 text-right">Esperado</th>
                                      <th className="px-4 py-2 text-right">Entregado</th>
                                      <th className="px-4 py-2 text-right">Diferencia</th>
                                      <th className="px-4 py-2 text-center">Estado</th>
                                      <th className="px-4 py-2 text-center">PDF</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-gray-100">
                                    {historialPorMensajero[m._id.toString()].map(c => (
                                      <tr key={c._id} className="hover:bg-gray-50">
                                        <td className="px-4 py-2 font-mono text-gray-700">{c.numeroRecibo}</td>
                                        <td className="px-4 py-2 text-gray-600">
                                          {c.fecha ? new Date(c.fecha).toLocaleDateString('es-CO', { timeZone: 'UTC' }) : '—'}
                                        </td>
                                        <td className="px-4 py-2 text-center">{c.domiciliosIncluidos?.length || 0}</td>
                                        <td className="px-4 py-2 text-right text-gray-700">{cop(c.totalGananciaEsperada)}</td>
                                        <td className="px-4 py-2 text-right text-gray-700">{cop(c.totalEntregado)}</td>
                                        <td className="px-4 py-2 text-right">
                                          <span className={`font-bold ${c.diferencia >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                                            {c.diferencia >= 0 ? '+' : ''}{cop(c.diferencia)}
                                          </span>
                                        </td>
                                        <td className="px-4 py-2 text-center"><BadgeEstado estado={c.estado} /></td>
                                        <td className="px-4 py-2 text-center">
                                          <button onClick={() => generarReciboCuadreMensajeroPDF(c)} className="text-[#15B9D5] hover:text-[#0e8fa3] p-1 rounded hover:bg-[#15B9D5]/10 transition-colors" title="Ver PDF">
                                            <Download size={14} />
                                          </button>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}

                          {!pend && !(historialPorMensajero[m._id.toString()] || []).length && (
                            <p className="text-sm text-gray-400 text-center py-4 italic">
                              Sin domicilios pendientes ni historial de cuadres.
                            </p>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                ];
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal cuadrar */}
      {modalEntrada && (
        <ModalCuadrarMensajero
          entrada={modalEntrada}
          onClose={() => setModalEntrada(null)}
          onSuccess={cargarDatos}
        />
      )}
    </div>
  );
};

export default CuadreMensajeros;