import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Modal from 'react-modal';
import ModalDomis from '../../components/domis/ModalDomis';
import styles from '../../styles/sppiner.module.css';
import clienteAxios from '../../config/axios';
import useAdmin from '../../hooks/useAdmin';
import useSWR from 'swr';
import DomisTab from '../../components/domis/DomisTab';
import * as XLSX from 'xlsx';

const customStyles = {
  overlay: {
    backgroundColor: 'rgba(0,0,0,0.45)',
    zIndex: 50,
  },
  content: {
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    background: '#fff',
    padding: '0',
    maxWidth: '90%',
    maxHeight: '90%',
    borderRadius: '1rem',
    overflow: 'auto',
  },
};

Modal.setAppElement('#root');

const Domis = () => {
  const [busqueda, setBusqueda] = useState('');
  const location = useLocation();
  const { modalOpen, setModalOpen, setNombreCli, setEmpresaCli, setDireccionCli, setTelefonoCli, toggleState, setToggleState } = useAdmin();

  useEffect(() => {
    if (location.state?.openModal) {
      setModalOpen(true);
      window.history.replaceState({}, '');
    }
  }, []);

  const fetcher = () => clienteAxios('/domis/listar-domis', { withCredentials: true }).then(res => res.data);
  const { data, error, isLoading } = useSWR('/domis/listar-domis', fetcher, { refreshInterval: 10000 });

  const { data: cuadresData } = useSWR(
    '/cuadre/listar',
    () => clienteAxios.get('/cuadre/listar', { withCredentials: true }).then(r => r.data),
    { revalidateOnFocus: false }
  );
  const recibidoPorMap = new Map((cuadresData ?? []).map(c => [c.referencia, c.recibidoPor]));

  const toggleTab = (index) => setToggleState(index);

  const filteredData = (() => {
    if (!data) return [];
    if (!busqueda.trim()) return data;
    const q = busqueda.trim().toLowerCase();
    return data.filter(d =>
      d.noDomi?.toLowerCase().includes(q) ||
      d.cliente?.empresa?.toLowerCase().includes(q) ||
      d.cliente?.nombres?.toLowerCase().includes(q) ||
      d.mensajero?.nombres?.toLowerCase().includes(q)
    );
  })();

  const counts = {
    pendientes: filteredData.filter(d => d.estado === 'pendiente por recoger' || d.estado === 'en bodega' || d.estado === 'en ruta').length,
    completados: filteredData.filter(d => d.estado === 'entregado').length,
    rechazados: filteredData.filter(d => d.estado === 'rechazado').length,
  };

  const [exportando, setExportando] = useState(false);

  const exportarCompletadosExcel = async () => {
    setExportando(true);
    try {
      const { data: cuadres } = await clienteAxios.get('/cuadre/listar', { withCredentials: true });
      const recibidoPorMap = new Map(cuadres.map(c => [c.referencia, c.recibidoPor || 'Sin registrar']));

      const completadas = filteredData.filter(d => d.estado === 'entregado');

      // Group domis by client
      const porCliente = new Map();
      for (const d of completadas) {
        const cId = d.cliente?._id || 'sin_cliente';
        const cNombre = d.cliente?.empresa || d.cliente?.nombres || 'Sin cliente';
        if (!porCliente.has(cId)) porCliente.set(cId, { nombre: cNombre, filas: [] });
        porCliente.get(cId).filas.push({
          'Código':              d.noDomi,
          'Mensajero':           d.mensajero?.nombres || '—',
          'Tarifa del servicio': d.valorDomi || 0,
          'Recibido por':        recibidoPorMap.get(d.noDomi) || 'Sin registrar',
        });
      }

      const wb = XLSX.utils.book_new();
      const usedNames = new Set();

      for (const { nombre, filas } of porCliente.values()) {
        // Sheet names: max 31 chars, no special chars
        let sheetName = nombre.replace(/[:\\\/\?\*\[\]]/g, '').slice(0, 31);
        if (usedNames.has(sheetName)) {
          let i = 2;
          while (usedNames.has(`${sheetName.slice(0, 28)}_${i}`)) i++;
          sheetName = `${sheetName.slice(0, 28)}_${i}`;
        }
        usedNames.add(sheetName);

        const ws = XLSX.utils.json_to_sheet(filas);
        ws['!cols'] = [{ wch: 20 }, { wch: 26 }, { wch: 24 }, { wch: 20 }];
        XLSX.utils.book_append_sheet(wb, ws, sheetName);
      }

      const hoy = new Date().toISOString().slice(0, 10);
      XLSX.writeFile(wb, `domis_completados_${hoy}.xlsx`);
    } catch (err) {
      console.error(err);
    } finally {
      setExportando(false);
    }
  };

  return (
    <div className="p-6 text-gray-800">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        {/* Search */}
        <div className="flex items-center w-full md:w-1/2 bg-white rounded-xl shadow-sm border border-gray-200 focus-within:ring-2 focus-within:ring-[#2291B9] transition-all">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-6 h-6 ml-4 text-gray-400"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
            />
          </svg>
          <input
            type="text"
            placeholder="Buscar por código de domicilio..."
            className="w-full py-3 px-4 bg-transparent outline-none text-gray-700 placeholder-gray-400"
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Export button — only on Completados tab */}
          {toggleState === 2 && counts.completados > 0 && (
            <button
              onClick={exportarCompletadosExcel}
              disabled={exportando}
              className="flex items-center justify-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-medium rounded-xl px-4 py-3 shadow-sm transition-all disabled:opacity-50"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-green-600">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              {exportando ? 'Exportando...' : 'Exportar Excel'}
            </button>
          )}

          {/* Create button */}
          <button
            className="flex items-center justify-center gap-2 bg-[#2291B9] hover:bg-[#2FA5CF] text-white font-medium rounded-xl px-5 py-3 shadow-sm transition-all cursor-pointer"
            onClick={() => setModalOpen(true)}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Registrar Nuevo Domi
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-2 text-sm font-semibold uppercase">
        <button
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-t-xl transition-all cursor-pointer ${
            toggleState === 1 ? 'bg-orange-500 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
          onClick={() => toggleTab(1)}
        >
          Pendientes
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
            toggleState === 1 ? 'bg-white/25 text-white' : 'bg-orange-100 text-orange-600'
          }`}>
            {counts.pendientes}
          </span>
        </button>
        <button
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-t-xl transition-all cursor-pointer ${
            toggleState === 2 ? 'bg-green-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
          onClick={() => toggleTab(2)}
        >
          Completados
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
            toggleState === 2 ? 'bg-white/25 text-white' : 'bg-green-100 text-green-700'
          }`}>
            {counts.completados}
          </span>
        </button>
        <button
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-t-xl transition-all cursor-pointer ${
            toggleState === 3 ? 'bg-red-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
          onClick={() => toggleTab(3)}
        >
          Rechazados
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
            toggleState === 3 ? 'bg-white/25 text-white' : 'bg-red-100 text-red-600'
          }`}>
            {counts.rechazados}
          </span>
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white shadow-md rounded-b-xl mt-0 border border-gray-200">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className={`${styles.skchase}`}>
              <div className={styles.skchasedot}></div>
              <div className={styles.skchasedot}></div>
              <div className={styles.skchasedot}></div>
              <div className={styles.skchasedot}></div>
              <div className={styles.skchasedot}></div>
              <div className={styles.skchasedot}></div>
            </div>
          </div>
        ) : filteredData.length ? (
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#F7F9FB] border-b border-gray-200 text-gray-600 uppercase text-xs">
              <tr>
                <th className="p-4 font-semibold">Código</th>
                <th className="p-4 font-semibold">Cliente</th>
                <th className="p-4 font-semibold">Mensajero</th>
                <th className="p-4 font-semibold">Estado</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody>
              <DomisTab data={filteredData} toggleState={toggleState} recibidoPorMap={recibidoPorMap} />
            </tbody>
          </table>
        ) : (
          <div className="text-center text-gray-500 py-12 text-sm">
            {busqueda.trim()
              ? `Sin resultados para "${busqueda}"`
              : 'No hay domicilios registrados.'}
          </div>
        )}
      </div>

      {/* Modal */}
      <ModalDomis
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setNombreCli('');
          setEmpresaCli('');
          setDireccionCli('');
          setTelefonoCli('');
        }}
      />
    </div>
  );
};

export default Domis;
