import { useState } from 'react';
import { X } from 'lucide-react';
import clienteAxios from '../../../../config/axios';
import Swal from 'sweetalert2';

const TIPOS = [
  { value: 'adelanto',      label: 'Adelanto',        color: 'text-orange-600', desc: 'Dinero adelantado sobre el sueldo del período' },
  { value: 'prestamo',      label: 'Préstamo',         color: 'text-red-600',    desc: 'Préstamo personal a descontar del sueldo' },
  { value: 'bonificacion',  label: 'Bonificación',     color: 'text-green-600',  desc: 'Bonificación adicional a sumar al sueldo' },
  { value: 'descuento',     label: 'Descuento',        color: 'text-red-500',    desc: 'Descuento general (daño, multa, etc.)' },
  { value: 'vuelta_perdida',label: 'Vuelta perdida',   color: 'text-purple-600', desc: 'Descuento por domicilio no completado sin justificación' },
];

const ModalAjusteMensajero = ({ mensajeros, mensajeroInicial, onClose, onSuccess }) => {
  const [mensajeroId, setMensajeroId] = useState(mensajeroInicial?._id || '');
  const [tipo, setTipo] = useState('adelanto');
  const [valor, setValor] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [fecha, setFecha] = useState(() => {
    const t = new Date();
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  });
  const [cargando, setCargando] = useState(false);

  const tipoActual = TIPOS.find(t => t.value === tipo);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!mensajeroId || !valor) {
      Swal.fire({ icon: 'warning', title: 'Campos requeridos', text: 'Selecciona mensajero e ingresa un valor.', confirmButtonColor: '#15B9D5' });
      return;
    }
    if (Number(valor) <= 0) {
      Swal.fire({ icon: 'warning', title: 'Valor inválido', text: 'El valor debe ser mayor a 0.', confirmButtonColor: '#15B9D5' });
      return;
    }
    setCargando(true);
    try {
      await clienteAxios.post('/cuadre-mensajero/ajustes', {
        mensajeroId,
        tipo,
        valor: Number(valor),
        descripcion,
        fecha
      }, { withCredentials: true });

      onSuccess();
      onClose();
      Swal.fire({ icon: 'success', title: 'Ajuste registrado', confirmButtonColor: '#15B9D5', timer: 1800, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: err.response?.data?.msg || 'No se pudo registrar el ajuste.', confirmButtonColor: '#15B9D5' });
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-base font-bold text-gray-900">Registrar ajuste</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Mensajero */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
              Mensajero <span className="text-red-500">*</span>
            </label>
            <select
              value={mensajeroId}
              onChange={e => setMensajeroId(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#15B9D5]"
              required
            >
              <option value="">Selecciona un mensajero</option>
              {(mensajeros || []).map(m => (
                <option key={m._id} value={m._id}>{m.nombres}</option>
              ))}
            </select>
          </div>

          {/* Tipo */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-2">
              Tipo de ajuste <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-1 gap-2">
              {TIPOS.map(t => (
                <label
                  key={t.value}
                  className={`flex items-start gap-3 px-3 py-2.5 rounded-xl border cursor-pointer transition-colors ${
                    tipo === t.value ? 'border-[#15B9D5] bg-[#15B9D5]/5' : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="tipo"
                    value={t.value}
                    checked={tipo === t.value}
                    onChange={() => setTipo(t.value)}
                    className="mt-0.5 accent-[#15B9D5]"
                  />
                  <div>
                    <p className={`text-sm font-semibold ${t.color}`}>{t.label}</p>
                    <p className="text-xs text-gray-500">{t.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Valor */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
              Valor (COP) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              step="1"
              value={valor}
              onChange={e => setValor(e.target.value)}
              placeholder="Ej: 50000"
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#15B9D5]"
              required
            />
          </div>

          {/* Fecha */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Fecha</label>
            <input
              type="date"
              value={fecha}
              onChange={e => setFecha(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#15B9D5]"
            />
          </div>

          {/* Descripcion */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Descripción / Motivo</label>
            <textarea
              value={descripcion}
              onChange={e => setDescripcion(e.target.value)}
              rows={2}
              placeholder="Ej: Adelanto solicitado para el lunes..."
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#15B9D5] resize-none"
            />
          </div>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={cargando} className="flex-1 py-2.5 rounded-xl bg-[#15B9D5] hover:bg-[#0e9ab3] text-white text-sm font-semibold transition-colors disabled:opacity-50">
              {cargando ? 'Registrando...' : `Registrar ${tipoActual?.label || ''}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalAjusteMensajero;