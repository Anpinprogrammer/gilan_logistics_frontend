import { useState, useEffect, useCallback, Fragment } from 'react';
import {
  ChevronDown, ChevronUp, Plus, FileSpreadsheet, Download,
  RefreshCw, CheckCircle2, XCircle, Clock, DollarSign,
  AlertTriangle, Wallet, TrendingUp
} from 'lucide-react';
import * as XLSX from 'xlsx';
import clienteAxios from '../../../../config/axios';
import Swal from 'sweetalert2';
import ModalAjusteMensajero from './ModalAjusteMensajero';
import { generarDesprendiblePDF } from '../../../../helpers/generarDesprendiblePDF';

const cop = (v) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(v || 0);

const fechaCorta = (d) =>
  d ? new Date(d).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '—';

const TIPOS_LABEL = {
  adelanto:      { label: 'Adelanto',       cls: 'bg-orange-100 text-orange-800' },
  prestamo:      { label: 'Préstamo',        cls: 'bg-red-100 text-red-800' },
  bonificacion:  { label: 'Bonificación',    cls: 'bg-green-100 text-green-800' },
  descuento:     { label: 'Descuento',       cls: 'bg-red-100 text-red-700' },
  vuelta_perdida:{ label: 'Vuelta perdida',  cls: 'bg-purple-100 text-purple-800' }
};

const ESTADO_NOMINA = {
  pendiente: { label: 'Pendiente', cls: 'bg-yellow-100 text-yellow-800', icon: <Clock size={11} /> },
  pagado:    { label: 'Pagado',    cls: 'bg-green-100 text-green-800',   icon: <CheckCircle2 size={11} /> },
  anulado:   { label: 'Anulado',  cls: 'bg-gray-100 text-gray-500',     icon: <XCircle size={11} /> }
};

const BadgeEstado = ({ estado }) => {
  const s = ESTADO_NOMINA[estado] || ESTADO_NOMINA.pendiente;
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${s.cls}`}>
      {s.icon}{s.label}
    </span>
  );
};

const ModalGenerarNomina = ({ mensajeros, onClose, onSuccess }) => {
  const [mensajeroId, setMensajeroId] = useState('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [notas, setNotas] = useState('');
  const [preview, setPreview] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [cargandoPreview, setCargandoPreview] = useState(false);

  const cop = (v) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(v || 0);

  const cargarPreview = async () => {
    if (!mensajeroId || !desde || !hasta) return;
    setCargandoPreview(true);
    try {
      // Fetch pending adjustments for preview
      const { data } = await clienteAxios.get(`/cuadre-mensajero/ajustes?mensajeroId=${mensajeroId}&estado=pendiente`, { withCredentials: true });
      let bon = 0, adel = 0, pres = 0, desc = 0, vp = 0;
      data.forEach(a => {
        if (a.tipo === 'bonificacion') bon += a.valor;
        else if (a.tipo === 'adelanto') adel += a.valor;
        else if (a.tipo === 'prestamo') pres += a.valor;
        else if (a.tipo === 'descuento') desc += a.valor;
        else if (a.tipo === 'vuelta_perdida') vp += a.valor;
      });
      setPreview({ ajustes: data, bonificaciones: bon, adelantos: adel, prestamos: pres, descuentos: desc, vueltasPerdidas: vp, totalDescuentos: adel + pres + desc + vp });
    } catch { setPreview(null); }
    finally { setCargandoPreview(false); }
  };

  useEffect(() => { if (mensajeroId && desde && hasta) cargarPreview(); }, [mensajeroId, desde, hasta]);

  const handleGenerar = async () => {
    if (!mensajeroId || !desde || !hasta) {
      Swal.fire({ icon: 'warning', title: 'Campos requeridos', text: 'Completa todos los campos.', confirmButtonColor: '#15B9D5' });
      return;
    }
    setCargando(true);
    try {
      const { data } = await clienteAxios.post('/cuadre-mensajero/nominas/generar', { mensajeroId, periodoDesde: desde, periodoHasta: hasta, notas }, { withCredentials: true });
      onSuccess();
      onClose();
      const { isConfirmed } = await Swal.fire({
        icon: 'success', title: 'Nómina generada',
        text: `${data.nomina.numeroRecibo} — Total neto: ${cop(data.nomina.totalNeto)}`,
        confirmButtonText: 'Ver desprendible', showCancelButton: true,
        cancelButtonText: 'Cerrar', confirmButtonColor: '#15B9D5'
      });
      if (isConfirmed) generarDesprendiblePDF(data.nomina);
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: err.response?.data?.msg || 'No se pudo generar la nómina.', confirmButtonColor: '#15B9D5' });
    } finally { setCargando(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-base font-bold text-gray-900">Generar nómina</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500">
            <XCircle size={18} />
          </button>
        </div>
        <div className="overflow-y-auto flex-1 px-6 py-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Mensajero <span className="text-red-500">*</span></label>
            <select value={mensajeroId} onChange={e => setMensajeroId(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#15B9D5]">
              <option value="">Selecciona un mensajero</option>
              {mensajeros.map(m => <option key={m._id} value={m._id}>{m.nombres}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Período desde <span className="text-red-500">*</span></label>
              <input type="date" value={desde} onChange={e => setDesde(e.target.value)}
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#15B9D5]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Hasta <span className="text-red-500">*</span></label>
              <input type="date" value={hasta} onChange={e => setHasta(e.target.value)}
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#15B9D5]" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Notas</label>
            <textarea value={notas} onChange={e => setNotas(e.target.value)} rows={2}
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#15B9D5] resize-none" />
          </div>

          {cargandoPreview && <p className="text-xs text-gray-400 text-center">Cargando ajustes pendientes...</p>}

          {preview && !cargandoPreview && (
            <div className="bg-[#15B9D5]/5 border border-[#15B9D5]/20 rounded-xl p-4">
              <p className="text-xs font-bold text-[#0e8fa3] uppercase mb-3">Vista previa de ajustes pendientes</p>
              <div className="space-y-1.5 text-sm">
                {preview.bonificaciones > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">+ Bonificaciones</span>
                    <span className="text-green-700 font-semibold">{cop(preview.bonificaciones)}</span>
                  </div>
                )}
                {preview.adelantos > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">− Adelantos</span>
                    <span className="text-red-600 font-semibold">−{cop(preview.adelantos)}</span>
                  </div>
                )}
                {preview.prestamos > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">− Préstamos</span>
                    <span className="text-red-600 font-semibold">−{cop(preview.prestamos)}</span>
                  </div>
                )}
                {preview.descuentos > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">− Descuentos</span>
                    <span className="text-red-600 font-semibold">−{cop(preview.descuentos)}</span>
                  </div>
                )}
                {preview.vueltasPerdidas > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">− Vueltas perdidas</span>
                    <span className="text-purple-700 font-semibold">−{cop(preview.vueltasPerdidas)}</span>
                  </div>
                )}
                {preview.ajustes.length === 0 && (
                  <p className="text-gray-400 italic text-xs">Sin ajustes pendientes para este mensajero.</p>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                El total bruto se calculará automáticamente según los domicilios entregados en el período.
              </p>
            </div>
          )}
        </div>
        <div className="px-6 py-4 border-t flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            Cancelar
          </button>
          <button onClick={handleGenerar} disabled={cargando}
            className="flex-1 py-2.5 rounded-xl bg-[#15B9D5] hover:bg-[#0e9ab3] text-white text-sm font-semibold transition-colors disabled:opacity-50">
            {cargando ? 'Generando...' : 'Generar nómina'}
          </button>
        </div>
      </div>
    </div>
  );
};

const AdelantosSueldos = () => {
  const [mensajeros, setMensajeros]   = useState([]);
  const [nominas, setNominas]         = useState([]);
  const [ajustes, setAjustes]         = useState([]);
  const [expandido, setExpandido]     = useState(null);
  const [cargando, setCargando]       = useState(true);
  const [modalAjuste, setModalAjuste] = useState(false);
  const [modalNomina, setModalNomina] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [mensajeroInicial, setMensajeroInicial] = useState(null);

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    try {
      const [resMens, resNom, resAjustes] = await Promise.all([
        clienteAxios.get('/mensajeros/listar-mensajeros', { withCredentials: true }),
        clienteAxios.get('/cuadre-mensajero/nominas', { withCredentials: true }),
        clienteAxios.get('/cuadre-mensajero/ajustes', { withCredentials: true })
      ]);
      setMensajeros(resMens.data);
      setNominas(resNom.data);
      setAjustes(resAjustes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => { cargarDatos(); }, [cargarDatos]);

  const nominasFiltradas = nominas.filter(n =>
    filtroEstado === 'todos' ? true : n.estado === filtroEstado
  );

  // Pending adjustments per mensajero
  const ajustesPorMensajero = ajustes.reduce((acc, a) => {
    const id = a.mensajero?._id?.toString() || a.mensajero?.toString();
    if (!acc[id]) acc[id] = [];
    acc[id].push(a);
    return acc;
  }, {});

  const marcarPagado = async (id) => {
    const conf = await Swal.fire({
      icon: 'question', title: '¿Marcar como pagada?',
      text: 'Esta acción no se puede deshacer.',
      showCancelButton: true, confirmButtonText: 'Sí, marcar pagada',
      cancelButtonText: 'Cancelar', confirmButtonColor: '#15B9D5'
    });
    if (!conf.isConfirmed) return;
    try {
      await clienteAxios.put(`/cuadre-mensajero/nominas/${id}/marcar-pagado`, {}, { withCredentials: true });
      cargarDatos();
      Swal.fire({ icon: 'success', title: 'Nómina pagada', timer: 1500, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: err.response?.data?.msg || 'No se pudo marcar como pagada.', confirmButtonColor: '#15B9D5' });
    }
  };

  const anularNomina = async (id) => {
    const conf = await Swal.fire({
      icon: 'warning', title: '¿Anular nómina?',
      text: 'Los ajustes aplicados volverán a estado pendiente.',
      showCancelButton: true, confirmButtonText: 'Sí, anular',
      cancelButtonText: 'Cancelar', confirmButtonColor: '#ef4444'
    });
    if (!conf.isConfirmed) return;
    try {
      await clienteAxios.put(`/cuadre-mensajero/nominas/${id}/anular`, {}, { withCredentials: true });
      cargarDatos();
      Swal.fire({ icon: 'success', title: 'Nómina anulada', timer: 1500, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: err.response?.data?.msg || 'No se pudo anular.', confirmButtonColor: '#15B9D5' });
    }
  };

  const anularAjuste = async (id) => {
    const conf = await Swal.fire({
      icon: 'warning', title: '¿Anular ajuste?',
      showCancelButton: true, confirmButtonText: 'Sí, anular',
      cancelButtonText: 'Cancelar', confirmButtonColor: '#ef4444'
    });
    if (!conf.isConfirmed) return;
    try {
      await clienteAxios.put(`/cuadre-mensajero/ajustes/${id}/anular`, {}, { withCredentials: true });
      cargarDatos();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: err.response?.data?.msg || 'No se pudo anular.', confirmButtonColor: '#15B9D5' });
    }
  };

  const exportarNominaExcel = () => {
    const filas = nominasFiltradas.map(n => ({
      Recibo: n.numeroRecibo,
      Mensajero: n.mensajero?.nombres || '',
      Cedula: n.mensajero?.cedula || '',
      Periodo_Desde: n.periodoDesde ? new Date(n.periodoDesde).toLocaleDateString('es-CO', { timeZone: 'UTC' }) : '',
      Periodo_Hasta: n.periodoHasta ? new Date(n.periodoHasta).toLocaleDateString('es-CO', { timeZone: 'UTC' }) : '',
      Domis_Completados: n.domiciliosCompletados,
      Total_Bruto: n.totalBruto,
      Bonificaciones: n.bonificaciones,
      Adelantos: n.adelantos,
      Prestamos: n.prestamos,
      Descuentos: n.descuentos,
      Vueltas_Perdidas: n.vueltasPerdidas,
      Total_Descuentos: n.totalDescuentos,
      Total_Neto: n.totalNeto,
      Estado: n.estado,
      Fecha_Pago: n.fechaPago ? new Date(n.fechaPago).toLocaleDateString('es-CO', { timeZone: 'UTC' }) : ''
    }));
    const ws = XLSX.utils.json_to_sheet(filas);
    // Wide columns
    ws['!cols'] = Object.keys(filas[0] || {}).map(() => ({ wch: 18 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Nóminas');

    // Ajustes sheet
    const filasAj = ajustes.map(a => ({
      Mensajero: a.mensajero?.nombres || '',
      Tipo: a.tipo,
      Valor: a.valor,
      Fecha: a.fecha ? new Date(a.fecha).toLocaleDateString('es-CO', { timeZone: 'UTC' }) : '',
      Descripcion: a.descripcion,
      Estado: a.estado
    }));
    const wsAj = XLSX.utils.json_to_sheet(filasAj);
    XLSX.utils.book_append_sheet(wb, wsAj, 'Ajustes');
    XLSX.writeFile(wb, `nominas_mensajeros_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  if (cargando) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400">
        <RefreshCw size={22} className="animate-spin mr-2" /> Cargando datos...
      </div>
    );
  }

  const pendientesGlobal = ajustes.filter(a => a.estado === 'pendiente');

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-gray-200">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900">Adelantos y Sueldos</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {nominas.length} nómina(s) · {pendientesGlobal.length} ajuste(s) pendiente(s)
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={cargarDatos} className="p-2 rounded-xl border border-gray-200 hover:bg-gray-100 text-gray-500 transition-colors" title="Actualizar">
            <RefreshCw size={15} />
          </button>
          <button
            onClick={() => { setMensajeroInicial(null); setModalAjuste(true); }}
            className="flex items-center gap-1.5 px-4 py-2 border border-[#15B9D5] text-[#15B9D5] hover:bg-[#15B9D5]/5 rounded-xl text-sm font-semibold transition-colors"
          >
            <Plus size={15} /> Registrar ajuste
          </button>
          <button
            onClick={() => setModalNomina(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#15B9D5] hover:bg-[#0e9ab3] text-white rounded-xl text-sm font-semibold transition-colors"
          >
            <DollarSign size={15} /> Generar nómina
          </button>
          <button onClick={exportarNominaExcel} className="flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-xl text-sm font-semibold transition-colors">
            <FileSpreadsheet size={15} /> Excel
          </button>
        </div>
      </div>

      {/* Ajustes pendientes alert */}
      {pendientesGlobal.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-5 py-3 flex items-center gap-3 text-sm text-yellow-800">
          <AlertTriangle size={16} className="shrink-0 text-yellow-500" />
          <span>
            <strong>{pendientesGlobal.length} ajuste(s) pendiente(s)</strong> aún no han sido aplicados a una nómina.
            Se incluirán automáticamente en la próxima nómina de cada mensajero.
          </span>
        </div>
      )}

      {/* Filtro nóminas */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs font-semibold text-gray-500 uppercase">Filtrar por estado:</span>
        {['todos', 'pendiente', 'pagado', 'anulado'].map(e => (
          <button
            key={e}
            onClick={() => setFiltroEstado(e)}
            className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
              filtroEstado === e
                ? 'bg-[#15B9D5] text-white border-[#15B9D5]'
                : 'border-gray-200 text-gray-500 hover:border-[#15B9D5] hover:text-[#15B9D5]'
            }`}
          >
            {e === 'todos' ? 'Todos' : e.charAt(0).toUpperCase() + e.slice(1)}
          </button>
        ))}
      </div>

      {/* Tabla nóminas */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b bg-gray-50 flex items-center gap-2">
          <Wallet size={16} className="text-[#15B9D5]" />
          <h3 className="text-sm font-bold text-gray-700">Historial de nóminas</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b">
                <th className="px-5 py-3 text-left">Mensajero</th>
                <th className="px-4 py-3 text-left">Período</th>
                <th className="px-4 py-3 text-center">Domis</th>
                <th className="px-4 py-3 text-right">Bruto</th>
                <th className="px-4 py-3 text-right">Descuentos</th>
                <th className="px-4 py-3 text-right font-bold">Neto</th>
                <th className="px-4 py-3 text-center">Estado</th>
                <th className="px-4 py-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {nominasFiltradas.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-gray-400 text-sm">
                    No hay nóminas{filtroEstado !== 'todos' ? ` con estado "${filtroEstado}"` : ''}.
                  </td>
                </tr>
              )}
              {nominasFiltradas.map((n) => {
                const isOpen = expandido === n._id;
                return (
                  <Fragment key={n._id}>
                    <tr className={`hover:bg-gray-50 transition-colors ${isOpen ? 'bg-[#15B9D5]/5' : ''}`}>
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-gray-900">{n.mensajero?.nombres || '—'}</div>
                        <div className="text-xs text-gray-500">{n.numeroRecibo}</div>
                      </td>
                      <td className="px-4 py-3.5 text-gray-600 text-xs">
                        {fechaCorta(n.periodoDesde)} — {fechaCorta(n.periodoHasta)}
                      </td>
                      <td className="px-4 py-3.5 text-center font-medium text-gray-700">{n.domiciliosCompletados}</td>
                      <td className="px-4 py-3.5 text-right text-gray-700">{cop(n.totalBruto)}</td>
                      <td className="px-4 py-3.5 text-right text-red-600 font-medium">
                        {n.totalDescuentos > 0 ? `−${cop(n.totalDescuentos)}` : <span className="text-gray-400">—</span>}
                      </td>
                      <td className="px-4 py-3.5 text-right font-bold text-[#15B9D5] text-base">{cop(n.totalNeto)}</td>
                      <td className="px-4 py-3.5 text-center"><BadgeEstado estado={n.estado} /></td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-center gap-1.5">
                          {n.estado === 'pendiente' && (
                            <button
                              onClick={() => marcarPagado(n._id)}
                              className="px-2.5 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-semibold transition-colors"
                              title="Marcar como pagada"
                            >
                              Pagar
                            </button>
                          )}
                          <button
                            onClick={() => generarDesprendiblePDF(n)}
                            className="p-1.5 text-[#15B9D5] hover:bg-[#15B9D5]/10 rounded-lg transition-colors"
                            title="Descargar desprendible PDF"
                          >
                            <Download size={14} />
                          </button>
                          {n.estado !== 'pagado' && n.estado !== 'anulado' && (
                            <button
                              onClick={() => anularNomina(n._id)}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title="Anular nómina"
                            >
                              <XCircle size={14} />
                            </button>
                          )}
                          <button
                            onClick={() => setExpandido(isOpen ? null : n._id)}
                            className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Ver detalle"
                          >
                            {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                          </button>
                        </div>
                      </td>
                    </tr>

                    {isOpen && (
                      <tr>
                        <td colSpan={8} className="bg-gray-50 border-t border-gray-100 p-0">
                          <div className="px-5 py-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Desglose financiero */}
                            <div className="bg-white rounded-xl border border-gray-200 p-4">
                              <p className="text-xs font-bold text-gray-500 uppercase mb-3">Desglose financiero</p>
                              <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Domicilios ({n.domiciliosCompletados})</span>
                                  <span className="font-medium text-gray-900">{cop(n.totalBruto)}</span>
                                </div>
                                {n.bonificaciones > 0 && (
                                  <div className="flex justify-between">
                                    <span className="text-green-600">+ Bonificaciones</span>
                                    <span className="font-medium text-green-700">{cop(n.bonificaciones)}</span>
                                  </div>
                                )}
                                {n.adelantos > 0 && (
                                  <div className="flex justify-between">
                                    <span className="text-red-500">− Adelantos</span>
                                    <span className="font-medium text-red-600">−{cop(n.adelantos)}</span>
                                  </div>
                                )}
                                {n.prestamos > 0 && (
                                  <div className="flex justify-between">
                                    <span className="text-red-500">− Préstamos</span>
                                    <span className="font-medium text-red-600">−{cop(n.prestamos)}</span>
                                  </div>
                                )}
                                {n.descuentos > 0 && (
                                  <div className="flex justify-between">
                                    <span className="text-red-500">− Descuentos</span>
                                    <span className="font-medium text-red-600">−{cop(n.descuentos)}</span>
                                  </div>
                                )}
                                {n.vueltasPerdidas > 0 && (
                                  <div className="flex justify-between">
                                    <span className="text-purple-600">− Vueltas perdidas</span>
                                    <span className="font-medium text-purple-700">−{cop(n.vueltasPerdidas)}</span>
                                  </div>
                                )}
                                <div className="flex justify-between border-t pt-2 font-bold">
                                  <span>Total neto</span>
                                  <span className="text-[#15B9D5] text-base">{cop(n.totalNeto)}</span>
                                </div>
                                {n.fechaPago && (
                                  <p className="text-xs text-gray-400">Pagado el {fechaCorta(n.fechaPago)}</p>
                                )}
                              </div>
                            </div>
                            {/* Notas */}
                            <div className="bg-white rounded-xl border border-gray-200 p-4">
                              <p className="text-xs font-bold text-gray-500 uppercase mb-2">Información</p>
                              <div className="space-y-2 text-xs text-gray-600">
                                <p><span className="font-semibold">Recibo:</span> {n.numeroRecibo}</p>
                                <p><span className="font-semibold">Período:</span> {fechaCorta(n.periodoDesde)} — {fechaCorta(n.periodoHasta)}</p>
                                <p><span className="font-semibold">Tarifa promedio / domi:</span> {cop(n.tarifaPromedio)}</p>
                                <p><span className="font-semibold">Elaborado por:</span> {n.realizadoPor?.nombre || n.realizadoPor?.usuario || '—'}</p>
                                {n.notas && <p><span className="font-semibold">Notas:</span> {n.notas}</p>}
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ajustes pendientes table */}
      {pendientesGlobal.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-5 py-3.5 border-b bg-yellow-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle size={15} className="text-yellow-600" />
              <h3 className="text-sm font-bold text-yellow-800">Ajustes pendientes ({pendientesGlobal.length})</h3>
            </div>
            <button
              onClick={() => { setMensajeroInicial(null); setModalAjuste(true); }}
              className="flex items-center gap-1 px-3 py-1.5 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg text-xs font-semibold transition-colors"
            >
              <Plus size={12} /> Nuevo
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase border-b">
                  <th className="px-5 py-3 text-left">Mensajero</th>
                  <th className="px-4 py-3 text-left">Tipo</th>
                  <th className="px-4 py-3 text-right">Valor</th>
                  <th className="px-4 py-3 text-left">Fecha</th>
                  <th className="px-4 py-3 text-left">Descripción</th>
                  <th className="px-4 py-3 text-center">Anular</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pendientesGlobal.map(a => {
                  const t = TIPOS_LABEL[a.tipo] || { label: a.tipo, cls: 'bg-gray-100 text-gray-700' };
                  return (
                    <tr key={a._id} className="hover:bg-gray-50">
                      <td className="px-5 py-3 font-medium text-gray-900">{a.mensajero?.nombres || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${t.cls}`}>{t.label}</span>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-gray-800">{cop(a.valor)}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{fechaCorta(a.fecha)}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs truncate max-w-[180px]">{a.descripcion || '—'}</td>
                      <td className="px-4 py-3 text-center">
                        <button onClick={() => anularAjuste(a._id)} className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-colors" title="Anular ajuste">
                          <XCircle size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals */}
      {modalAjuste && (
        <ModalAjusteMensajero
          mensajeros={mensajeros}
          mensajeroInicial={mensajeroInicial}
          onClose={() => { setModalAjuste(false); setMensajeroInicial(null); }}
          onSuccess={cargarDatos}
        />
      )}
      {modalNomina && (
        <ModalGenerarNomina
          mensajeros={mensajeros}
          onClose={() => setModalNomina(false)}
          onSuccess={cargarDatos}
        />
      )}
    </div>
  );
};

export default AdelantosSueldos;