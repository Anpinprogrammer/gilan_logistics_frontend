import { useState } from 'react';
import { X, FileText, DollarSign, AlertCircle } from 'lucide-react';
import clienteAxios from '../../../config/axios';
import Swal from 'sweetalert2';
import { generarReciboPDF } from '../../../helpers/generarReciboPDF';

const formatCOP = (v) =>
  Number(v).toLocaleString('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 });

const formatFecha = (d) =>
  new Date(d).toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });

const BadgePago = ({ recibidoPor, cobrable }) => {
  if (cobrable) {
    return (
      <span className="inline-flex items-center gap-1 bg-orange-100 text-orange-700 text-xs font-semibold px-2 py-0.5 rounded-full">
        Cliente — se cobra
      </span>
    );
  }
  if (recibidoPor === 'Sin registrar') {
    return (
      <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-500 text-xs font-semibold px-2 py-0.5 rounded-full">
        Sin registrar
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-xs font-semibold px-2 py-0.5 rounded-full">
      {recibidoPor} — ya cobrado
    </span>
  );
};

const ModalCuadrarCliente = ({ clienteData, onClose, onSuccess }) => {
  const { cliente, domicilios, totalEsperado, totalDomis } = clienteData;
  const [totalRecibido, setTotalRecibido] = useState('');
  const [notas, setNotas] = useState('');
  const [loading, setLoading] = useState(false);

  const domisCobrables = domicilios.filter(d => d.cobrableAlCliente);
  const diferencia = totalRecibido !== '' ? Number(totalRecibido) - totalEsperado : null;

  const handleSubmit = async () => {
    if (!totalRecibido || Number(totalRecibido) < 0) {
      Swal.fire({ icon: 'warning', title: 'Campo requerido', text: 'Ingresa el total recibido del cliente.' });
      return;
    }

    const confirm = await Swal.fire({
      icon: 'question',
      title: '¿Confirmar cuadre?',
      html: `<p>Se registrará el cuadre de <strong>${cliente.empresa}</strong>.<br/>Total esperado: <strong>${formatCOP(totalEsperado)}</strong> · Recibido: <strong>${formatCOP(totalRecibido)}</strong></p>`,
      showCancelButton: true,
      confirmButtonText: 'Sí, cuadrar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#2291B9',
    });

    if (!confirm.isConfirmed) return;

    setLoading(true);
    try {
      const { data } = await clienteAxios.post('/cuadre/registrar-cuadre-cliente', {
        clienteId: cliente._id,
        domiciliosIncluidos: domicilios.map(d => d.noDomi),
        totalEsperado,
        totalRecibido: Number(totalRecibido),
        notas
      }, { withCredentials: true });

      onSuccess();

      const { value: verRecibo } = await Swal.fire({
        icon: 'success',
        title: 'Cuadre registrado',
        text: `Recibo N° ${data.cuadre.numeroRecibo} generado exitosamente.`,
        showCancelButton: true,
        confirmButtonText: 'Ver recibo PDF',
        cancelButtonText: 'Cerrar',
        confirmButtonColor: '#2291B9',
      });

      if (verRecibo) {
        generarReciboPDF(data.cuadre);
      }
    } catch (error) {
      console.error(error);
      Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo registrar el cuadre.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gradient-to-r from-[#1e3a5f] to-[#2291B9] text-white rounded-t-2xl">
          <div>
            <h2 className="text-xl font-bold">Cuadrar Cliente</h2>
            <p className="text-sm opacity-80 mt-0.5">{cliente.empresa} · {cliente.nombres}</p>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white transition">
            <X size={22} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 p-6 space-y-5">

          {/* Info banner */}
          <div className="flex items-start gap-2 bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-blue-700">
            <AlertCircle size={14} className="shrink-0 mt-0.5" />
            <span>Solo se cobra al cliente el dinero que <strong>él mismo recibió</strong> (COD). Los pagos recibidos por mensajero o Gilan no se incluyen en el total a cobrar.</span>
          </div>

          {/* Domicilios list */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-3">
              Domicilios ({totalDomis}) · {domisCobrables.length} a cobrar al cliente
            </p>
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-4 py-2.5 text-left font-semibold">Código</th>
                    <th className="px-4 py-2.5 text-left font-semibold">Fecha</th>
                    <th className="px-4 py-2.5 text-left font-semibold">Pago recibido por</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Valor</th>
                  </tr>
                </thead>
                <tbody>
                  {domicilios.map((d, i) => (
                    <tr
                      key={d.noDomi}
                      className={`${i % 2 === 0 ? 'bg-white' : 'bg-gray-50'} ${!d.cobrableAlCliente ? 'opacity-50' : ''}`}
                    >
                      <td className="px-4 py-2.5 font-mono text-xs text-gray-700">{d.noDomi}</td>
                      <td className="px-4 py-2.5 text-gray-600">{formatFecha(d.fecha)}</td>
                      <td className="px-4 py-2.5">
                        <BadgePago recibidoPor={d.recibidoPor} cobrable={d.cobrableAlCliente} />
                      </td>
                      <td className={`px-4 py-2.5 text-right font-medium ${d.cobrableAlCliente ? 'text-gray-800' : 'text-gray-400 line-through'}`}>
                        {formatCOP(d.valorDomi)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-blue-50 border-t border-gray-200">
                  <tr>
                    <td colSpan={3} className="px-4 py-2.5 font-bold text-gray-700 text-sm">
                      Total a cobrar al cliente
                    </td>
                    <td className="px-4 py-2.5 text-right font-bold text-blue-700">{formatCOP(totalEsperado)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {domisCobrables.length === 0 && (
              <p className="text-center text-xs text-gray-400 mt-2">
                Ningún domicilio tiene pago cobrado al cliente directamente.
              </p>
            )}
          </div>

          {/* Total recibido */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              <DollarSign size={14} className="inline mr-1" />
              Total recibido del cliente (COP) *
            </label>
            <input
              type="number"
              min="0"
              value={totalRecibido}
              onChange={e => setTotalRecibido(e.target.value)}
              placeholder={String(totalEsperado)}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-[#2291B9] focus:border-transparent"
            />
          </div>

          {/* Diferencia preview */}
          {diferencia !== null && (
            <div className={`rounded-xl p-4 flex items-center justify-between ${
              diferencia >= 0 ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
            }`}>
              <span className={`font-semibold text-sm ${diferencia >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                {diferencia >= 0 ? 'Excedente' : 'Faltante'}
              </span>
              <span className={`text-lg font-bold ${diferencia >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                {formatCOP(Math.abs(diferencia))}
              </span>
            </div>
          )}

          {/* Notas */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              <FileText size={14} className="inline mr-1" />
              Notas (opcional)
            </label>
            <textarea
              value={notas}
              onChange={e => setNotas(e.target.value)}
              placeholder="Observaciones sobre el cuadre..."
              rows={3}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#2291B9] focus:border-transparent"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t border-gray-100">
          <button
            onClick={onClose}
            className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 py-3 bg-[#2291B9] hover:bg-[#1A7799] text-white font-bold rounded-xl transition shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Registrando...' : 'Confirmar Cuadre'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalCuadrarCliente;