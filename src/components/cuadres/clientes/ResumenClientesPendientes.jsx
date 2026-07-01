import { useState, useCallback } from 'react';
import useSWR from 'swr';
import { Users, FileSpreadsheet, CheckCircle2, AlertCircle } from 'lucide-react';
import clienteAxios from '../../../config/axios';
import ModalCuadrarCliente from './ModalCuadrarCliente';
import * as XLSX from 'xlsx';

const formatCOP = (v) =>
  Number(v).toLocaleString('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 });

const fetcher = (url) =>
  clienteAxios(url, { withCredentials: true }).then(r => r.data);

const ResumenClientesPendientes = () => {
  const { data, isLoading, mutate } = useSWR('/cuadre/pendientes-clientes', fetcher);
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);

  const handleSuccess = useCallback(() => {
    setClienteSeleccionado(null);
    mutate();
  }, [mutate]);

  const descargarExcelGlobal = () => {
    if (!data?.length) return;
    const rows = data.map(entry => ({
      Empresa: entry.cliente?.empresa,
      Contacto: entry.cliente?.nombres,
      Teléfono: entry.cliente?.telefono,
      'Nº Domicilios': entry.totalDomis,
      'Total Esperado (COP)': entry.totalEsperado,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Pendientes');
    XLSX.writeFile(wb, 'clientes_pendientes_cuadre.xlsx');
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-24">
        <div className="w-10 h-10 border-4 border-[#2291B9] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const clientesPendientes = data || [];

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
              <AlertCircle size={20} className="text-orange-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Clientes Pendientes de Cuadre</h2>
              <p className="text-sm text-gray-500">
                {clientesPendientes.length} {clientesPendientes.length === 1 ? 'cliente con domicilios' : 'clientes con domicilios'} entregados sin cuadrar
              </p>
            </div>
          </div>
          {clientesPendientes.length > 0 && (
            <button
              onClick={descargarExcelGlobal}
              className="flex items-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 px-4 py-2.5 rounded-xl font-medium text-sm shadow-sm transition"
            >
              <FileSpreadsheet size={16} />
              Exportar Excel
            </button>
          )}
        </div>

        {/* Empty state */}
        {clientesPendientes.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <CheckCircle2 size={48} className="mx-auto text-green-400 mb-3" />
            <h3 className="text-lg font-semibold text-gray-700">Todo al día</h3>
            <p className="text-sm text-gray-400 mt-1">No hay clientes con domicilios pendientes de cuadrar.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Cliente</th>
                  <th className="px-5 py-3.5 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">Nº Domis</th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">A cobrar al cliente</th>
                  <th className="px-5 py-3.5 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {clientesPendientes.map((entry, i) => (
                  <tr key={entry.cliente._id} className={`transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'} hover:bg-blue-50/30`}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#2291B9]/10 flex items-center justify-center shrink-0">
                          <Users size={16} className="text-[#2291B9]" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">{entry.cliente.empresa}</p>
                          <p className="text-xs text-gray-400">{entry.cliente.nombres}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-orange-100 text-orange-700 font-bold text-sm">
                        {entry.totalDomis}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {entry.totalEsperado > 0 ? (
                        <span className="font-semibold text-gray-800">{formatCOP(entry.totalEsperado)}</span>
                      ) : (
                        <span className="text-xs text-gray-400 italic">Sin cobros pendientes</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <button
                        onClick={() => setClienteSeleccionado(entry)}
                        className="inline-flex items-center gap-1.5 bg-[#2291B9] hover:bg-[#1A7799] text-white text-xs font-semibold px-4 py-2 rounded-lg transition shadow-sm"
                      >
                        <CheckCircle2 size={13} />
                        Cuadrar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50 border-t-2 border-gray-200">
                <tr>
                  <td className="px-5 py-3.5 font-bold text-gray-700 text-sm">
                    Total ({clientesPendientes.length} clientes)
                  </td>
                  <td className="px-5 py-3.5 text-center font-bold text-gray-700">
                    {clientesPendientes.reduce((s, e) => s + e.totalDomis, 0)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-bold text-[#2291B9]">
                    {formatCOP(clientesPendientes.reduce((s, e) => s + e.totalEsperado, 0))}
                    <p className="text-xs text-gray-400 font-normal">solo pagos del cliente</p>
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {clienteSeleccionado && (
        <ModalCuadrarCliente
          clienteData={clienteSeleccionado}
          onClose={() => setClienteSeleccionado(null)}
          onSuccess={handleSuccess}
        />
      )}
    </>
  );
};

export default ResumenClientesPendientes;