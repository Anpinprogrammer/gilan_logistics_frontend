import useSWR from 'swr';
import { FileText, Download, ChevronDown, ChevronUp, ClipboardList } from 'lucide-react';
import { useState } from 'react';
import clienteAxios from '../../../config/axios';
import { generarReciboPDF } from '../../../helpers/generarReciboPDF';
import * as XLSX from 'xlsx';

const formatCOP = (v) =>
  Number(v).toLocaleString('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 });

const formatFecha = (d) =>
  new Date(d).toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });

const fetcher = (url) =>
  clienteAxios(url, { withCredentials: true }).then(r => r.data);

const HistorialCuadresCliente = () => {
  const { data, isLoading } = useSWR('/cuadre/historial-cuadres', fetcher);
  const [expandedId, setExpandedId] = useState(null);

  const descargarExcel = () => {
    if (!data?.length) return;
    const rows = data.map(c => ({
      'Nº Recibo': c.numeroRecibo,
      'Fecha': formatFecha(c.fecha),
      'Cliente': c.cliente?.empresa,
      'Contacto': c.cliente?.nombres,
      'Domicilios': c.domiciliosIncluidos?.length,
      'Total Esperado': c.totalEsperado,
      'Total Recibido': c.totalRecibido,
      'Diferencia': c.diferencia,
      'Estado': c.estado === 'cuadrado' ? 'Cuadrado' : 'Con diferencia',
      'Realizado por': c.realizadoPor?.nombre || c.realizadoPor?.usuario || '',
      'Notas': c.notas
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Historial Cuadres');
    XLSX.writeFile(wb, 'historial_cuadres_clientes.xlsx');
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-24">
        <div className="w-10 h-10 border-4 border-[#2291B9] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const historial = data || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
            <ClipboardList size={20} className="text-green-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Historial de Cuadres</h2>
            <p className="text-sm text-gray-500">
              {historial.length} {historial.length === 1 ? 'cuadre registrado' : 'cuadres registrados'}
            </p>
          </div>
        </div>
        {historial.length > 0 && (
          <button
            onClick={descargarExcel}
            className="flex items-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 px-4 py-2.5 rounded-xl font-medium text-sm shadow-sm transition"
          >
            <Download size={16} />
            Exportar Excel
          </button>
        )}
      </div>

      {historial.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <FileText size={48} className="mx-auto text-gray-300 mb-3" />
          <h3 className="text-lg font-semibold text-gray-600">Sin cuadres registrados</h3>
          <p className="text-sm text-gray-400 mt-1">Los cuadres completados aparecerán aquí.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {historial.map((cuadre) => {
            const isExpanded = expandedId === cuadre._id;
            const esCuadrado = cuadre.estado === 'cuadrado';

            return (
              <div
                key={cuadre._id}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
              >
                {/* Row principal */}
                <div className="grid grid-cols-[1fr_auto_auto_auto_auto_auto] items-center gap-4 px-5 py-4">
                  {/* Cliente */}
                  <div>
                    <p className="font-semibold text-gray-800">{cuadre.cliente?.empresa}</p>
                    <p className="text-xs text-gray-400">{cuadre.cliente?.nombres}</p>
                  </div>

                  {/* Fecha */}
                  <div className="text-center">
                    <p className="text-xs text-gray-400 mb-0.5">Fecha</p>
                    <p className="text-sm font-medium text-gray-700">{formatFecha(cuadre.fecha)}</p>
                  </div>

                  {/* Domis */}
                  <div className="text-center">
                    <p className="text-xs text-gray-400 mb-0.5">Domis</p>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-700 font-bold text-sm">
                      {cuadre.domiciliosIncluidos?.length || 0}
                    </span>
                  </div>

                  {/* Diferencia */}
                  <div className="text-center">
                    <p className="text-xs text-gray-400 mb-0.5">Diferencia</p>
                    <span className={`text-sm font-bold ${cuadre.diferencia >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCOP(cuadre.diferencia)}
                    </span>
                  </div>

                  {/* Estado */}
                  <div>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                      esCuadrado
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {esCuadrado ? 'Cuadrado' : 'Con diferencia'}
                    </span>
                  </div>

                  {/* Acciones */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => generarReciboPDF(cuadre)}
                      title="Descargar recibo PDF"
                      className="p-2 rounded-lg hover:bg-blue-50 text-[#2291B9] transition"
                    >
                      <FileText size={16} />
                    </button>
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : cuadre._id)}
                      title={isExpanded ? 'Contraer' : 'Ver detalle'}
                      className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition"
                    >
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>
                </div>

                {/* Panel expandido */}
                {isExpanded && (
                  <div className="border-t border-gray-100 bg-gray-50 px-5 py-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {/* Resumen financiero */}
                      <div className="space-y-2">
                        <p className="text-xs font-semibold uppercase text-gray-400 tracking-wide mb-3">Resumen financiero</p>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Total esperado</span>
                          <span className="font-medium">{formatCOP(cuadre.totalEsperado)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Total recibido</span>
                          <span className="font-medium">{formatCOP(cuadre.totalRecibido)}</span>
                        </div>
                        <div className="flex justify-between text-sm border-t border-gray-200 pt-2 mt-1">
                          <span className="font-semibold">Diferencia</span>
                          <span className={`font-bold ${cuadre.diferencia >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {formatCOP(cuadre.diferencia)}
                          </span>
                        </div>
                        {cuadre.notas && (
                          <div className="mt-3 bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-xs text-yellow-800">
                            <strong>Notas:</strong> {cuadre.notas}
                          </div>
                        )}
                        <p className="text-xs text-gray-400 pt-1">
                          Recibo: <span className="font-mono">{cuadre.numeroRecibo}</span>
                          {cuadre.realizadoPor && ` · Realizado por: ${cuadre.realizadoPor.nombre || cuadre.realizadoPor.usuario}`}
                        </p>
                      </div>

                      {/* Domicilios incluidos */}
                      <div>
                        <p className="text-xs font-semibold uppercase text-gray-400 tracking-wide mb-3">
                          Domicilios incluidos ({cuadre.domiciliosIncluidos?.length})
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {cuadre.domiciliosIncluidos?.map(noDomi => (
                            <span
                              key={noDomi}
                              className="bg-white border border-gray-200 text-gray-600 text-xs font-mono px-3 py-1 rounded-lg"
                            >
                              {noDomi}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default HistorialCuadresCliente;