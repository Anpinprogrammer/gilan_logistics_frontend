import { useState } from 'react';
import { X, CheckCircle2, AlertTriangle } from 'lucide-react';
import clienteAxios from '../../../../config/axios';
import Swal from 'sweetalert2';
import { generarReciboCuadreMensajeroPDF } from '../../../../helpers/generarDesprendiblePDF';

const cop = (v) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(v || 0);

const ModalCuadrarMensajero = ({ entrada, onClose, onSuccess }) => {
  const { mensajero, domicilios, totalAEntregar } = entrada;

  const [totalEntregado, setTotalEntregado] = useState('');
  const [notas, setNotas] = useState('');
  const [cargando, setCargando] = useState(false);

  const entregado = Number(totalEntregado) || 0;
  const diferencia = entregado - totalAEntregar;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!totalEntregado) {
      Swal.fire({ icon: 'warning', title: 'Valor requerido', text: 'Ingresa el total entregado por el mensajero.', confirmButtonColor: '#15B9D5' });
      return;
    }
    setCargando(true);
    try {
      const { data } = await clienteAxios.post('/cuadre-mensajero/registrar', {
        mensajeroId: mensajero._id,
        domiciliosIncluidos: domicilios.map(d => d.noDomi),
        totalGananciaEsperada: totalAEntregar,
        totalEntregado: entregado,
        notas
      }, { withCredentials: true });

      onSuccess();
      onClose();

      const { isConfirmed } = await Swal.fire({
        icon: 'success',
        title: 'Cuadre registrado',
        text: `Recibo ${data.cuadre.numeroRecibo} generado.`,
        confirmButtonText: 'Ver PDF',
        showCancelButton: true,
        cancelButtonText: 'Cerrar',
        confirmButtonColor: '#15B9D5'
      });
      if (isConfirmed) generarReciboCuadreMensajeroPDF(data.cuadre);
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: err.response?.data?.msg || 'No se pudo registrar el cuadre.', confirmButtonColor: '#15B9D5' });
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Cuadrar mensajero</h2>
            <p className="text-sm text-gray-500 mt-0.5">{mensajero.nombres} · {domicilios.length} domicilio(s) pendiente(s)</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden flex-1">
          {/* Domis table */}
          <div className="overflow-y-auto flex-1 px-6 py-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Domicilios a incluir en el cuadre
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 mb-4 text-xs text-blue-800">
              El mensajero debe entregar el <strong>valor completo cobrado al cliente</strong> en cada domicilio donde él recibió el efectivo.
              Su pago del 70% se liquida por separado en la nómina. Las filas atenuadas corresponden a pagos que no pasaron por el mensajero.
            </div>

            <div className="border rounded-xl overflow-hidden mb-5">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-xs font-semibold text-gray-600 uppercase">
                    <th className="px-4 py-3 text-left">Código</th>
                    <th className="px-4 py-3 text-left">Cliente</th>
                    <th className="px-4 py-3 text-left">Fecha</th>
                    <th className="px-4 py-3 text-left">Cobrado por</th>
                    <th className="px-4 py-3 text-right">Valor domi</th>
                    <th className="px-4 py-3 text-right">A entregar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {domicilios.map((d) => (
                    <tr key={d.noDomi} className={`hover:bg-gray-50 ${!d.cobradoPorMensajero ? 'opacity-40' : ''}`}>
                      <td className="px-4 py-3 font-mono text-xs text-gray-700">{d.noDomi}</td>
                      <td className="px-4 py-3 text-gray-700 truncate max-w-[120px]">{d.cliente}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs">
                        {d.fecha ? new Date(d.fecha).toLocaleDateString('es-CO', { timeZone: 'UTC' }) : '—'}
                      </td>
                      <td className="px-4 py-3">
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
                      <td className="px-4 py-3 text-right text-gray-700">{cop(d.valorDomi)}</td>
                      <td className="px-4 py-3 text-right font-semibold">
                        {d.cobradoPorMensajero
                          ? <span className="text-[#15B9D5]">{cop(d.valorDomi)}</span>
                          : <span className="text-gray-300 line-through text-xs">{cop(d.valorDomi)}</span>
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-[#15B9D5]/10">
                    <td colSpan={5} className="px-4 py-3 text-right font-bold text-sm text-gray-800">
                      Total a entregar a Gilan Logistics:
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-[#15B9D5] text-base">
                      {cop(totalAEntregar)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Total de dinero entregado a Gilan <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={totalEntregado}
                  onChange={e => setTotalEntregado(e.target.value)}
                  placeholder="0"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#15B9D5] focus:border-transparent"
                />
              </div>
              <div className="flex items-center justify-center">
                {totalEntregado !== '' && (
                  <div className={`w-full rounded-xl px-4 py-3 text-center ${
                    diferencia === 0
                      ? 'bg-gray-50 border border-gray-200 text-gray-600'
                      : diferencia > 0
                      ? 'bg-green-50 border border-green-200'
                      : 'bg-red-50 border border-red-200'
                  }`}>
                    <p className="text-xs font-semibold text-gray-500 mb-1">
                      {diferencia > 0 ? 'Excedente' : diferencia < 0 ? 'Faltante' : 'Cuadrado exacto'}
                    </p>
                    <p className={`text-xl font-bold ${
                      diferencia === 0 ? 'text-gray-700' : diferencia > 0 ? 'text-green-700' : 'text-red-700'
                    }`}>
                      {diferencia > 0 ? '+' : ''}{cop(diferencia)}
                    </p>
                    {diferencia === 0 && (
                      <p className="text-xs text-green-600 mt-1 flex items-center justify-center gap-1">
                        <CheckCircle2 size={12} /> Cuadre perfecto
                      </p>
                    )}
                    {diferencia < 0 && (
                      <p className="text-xs text-red-600 mt-1 flex items-center justify-center gap-1">
                        <AlertTriangle size={12} /> El mensajero entregó menos
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Notas u observaciones</label>
              <textarea
                value={notas}
                onChange={e => setNotas(e.target.value)}
                rows={2}
                placeholder="Ej: El mensajero reportó un domicilio devuelto..."
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#15B9D5] resize-none"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t flex items-center justify-end gap-3 bg-gray-50 rounded-b-2xl">
            <button type="button" onClick={onClose} className="px-5 py-2 rounded-xl border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={cargando || !totalEntregado}
              className="px-6 py-2 rounded-xl bg-[#15B9D5] hover:bg-[#0e9ab3] text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {cargando ? 'Registrando...' : 'Confirmar cuadre'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalCuadrarMensajero;