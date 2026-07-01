import { useState, useEffect } from 'react';
import { mutate } from 'swr';
import Swal from 'sweetalert2';
import clienteAxios from '../../config/axios';
import {
    FileText,
    Package,
    Bike,
    CheckCircle,
    XCircle
  } from 'lucide-react';

import { formatearEnPesosColombianos, formatearFecha } from '../../data';
import ModalConfirmacionPago from './ModalConfirmacionPago';

const pasos = [
    { estado: 'pendiente por recoger', icono: FileText, color: 'text-yellow-400 scale-110' },
    { estado: 'en bodega', icono: Package, color: 'text-orange-400 scale-110' },
    { estado: 'en ruta', icono: Bike, color: 'text-blue-400 scale-110' },
    { estado: 'entregado', icono: CheckCircle, color: 'text-green-400 scale-110' },
    { estado: 'rechazado', icono: XCircle, color: 'text-red-400 scale-110' }
    ];

const DetalleDomi = ({ domi }) => {

  const { _id, cliente, direccion, fecha, mensajero, nombreEntrega, notas, valorDomi, telefono, ruta } = domi

  const [domicilio, setDomicilio] = useState(domi)
  const [modalPago, setModalPago] = useState({})

  // Sync local state when SWR refreshes the domi (e.g. after mutate or tab switch)
  useEffect(() => {
    setDomicilio(domi)
  }, [domi._id, domi.estado])
  
  const progreso = () => {
        let index
        if(domicilio.estado === 'entregado' || domicilio.estado === 'rechazado'){
            return index = 100
        } else {
            index = pasos.findIndex(p => p.estado === domicilio.estado);
            return index >= 0 ? ((index + 1) / pasos.length) * 100 : 0;
        }
        
    
  };

  const esperarConfirmacionPago = () => {
  return new Promise((resolve, reject) => {
    setModalPago({
      abierto: true,
      onConfirmar: () => {
        setModalPago({ abierto: false }); 
        resolve(true);
      },
      onCancelar: () => {
        setModalPago({ abierto: false });
        reject(new Error("Pago cancelado"));
      }
    });
  });
};


  const cambiarEstado = async (nuevoEstado) => {
    if (nuevoEstado === 'entregado') {
      try {
        await esperarConfirmacionPago();
      } catch (e) {
        return;
      }
    }

    if (nuevoEstado === 'rechazado') {
      try {
        await clienteAxios.put(`/domis/actualizar-estado-domi/${_id}`, { estado: nuevoEstado }, { withCredentials: true });
      } catch (error) {
        console.log(error);
        return;
      }
      setDomicilio({ ...domicilio, estado: nuevoEstado });
      await Swal.fire({
        icon: 'error',
        title: 'Domicilio rechazado',
        text: 'El domicilio ha sido marcado como rechazado.',
        confirmButtonText: 'Cerrar',
        confirmButtonColor: '#EF4444',
      });
      await mutate('/domis/listar-domis');
      return;
    }

    setDomicilio({ ...domicilio, estado: nuevoEstado });
    try {
      await clienteAxios.put(`/domis/actualizar-estado-domi/${_id}`, { estado: nuevoEstado }, { withCredentials: true });
      await mutate('/domis/listar-domis');
    } catch (error) {
      console.log(error);
    }
  };

  const colorBarra = () => {
    switch (domicilio.estado) {
      case 'pendiente por recoger':
        return 'bg-yellow-400';
      case 'en bodega':
        return 'bg-orange-500'
      case 'en ruta':
        return 'bg-blue-500';
      case 'entregado':
        return 'bg-green-500';
      case 'rechazado':
        return 'bg-red-500';
      default:
        return 'bg-gray-300';
    }
  };
  

  return (
    <>
    <div className="bg-gray-200 p-4 shadow space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-center">
        {/** Columna 1 Datos del cliente */}
        <div>
            <p><strong>Cliente:{' '}</strong>{cliente.nombres}</p>
            <p><strong>Empresa:{' '}</strong>{cliente.empresa}</p>
            <p><strong>Dirección:{' '}</strong>{cliente.direccion}</p>
            <p><strong>Teléfono:{' '}</strong>{cliente.telefono}</p>
        </div>

        {/** Columna 2 Datos del Mensajero*/}
        <div>
            <p><strong>Mensajero:{' '}</strong>{mensajero.nombres} </p>
            <p><strong>Ruta:{' '}</strong>{ruta}</p>
            <p><strong>Fecha:{' '}</strong>{formatearFecha(fecha)}</p>
            <p><strong>Valor:{' '}</strong>{formatearEnPesosColombianos(valorDomi)}</p>
        </div>

        {/** Columna 3 Datos Direccion Entrega */}
        <div>
            <p><strong>Recibe:{' '}</strong>{nombreEntrega}</p>
            <p><strong>Direccion:{' '}</strong>{direccion}</p>
            <p><strong>Telefono:{' '}</strong>{telefono}</p>
            <p><strong>Notas:{' '}</strong>{notas}</p>
        </div>
      </div>

      {/* Barra de estado o banner de entregado */}
      {domicilio.estado === 'entregado' ? (
        <div className="mt-4 flex items-center gap-3 bg-green-50 border border-green-200 rounded-xl px-5 py-4">
          <CheckCircle className="w-7 h-7 text-green-500 shrink-0" />
          <div>
            <p className="font-semibold text-green-800 text-sm">Domicilio entregado</p>
            <p className="text-xs text-green-600 mt-0.5">Este domicilio fue entregado exitosamente. El estado ya no puede modificarse.</p>
          </div>
        </div>
      ) : (
        <div className="relative mt-6">
          <div className="flex justify-between mb-2">
            {pasos.map((paso, idx) => {
              const Icono = paso.icono;
              const activo = domicilio.estado === paso.estado;

              return (
                <button
                  key={idx}
                  onClick={() => cambiarEstado(paso.estado)}
                  className="flex flex-col items-center text-center w-full focus:outline-none cursor-pointer transition-transform transform hover:scale-105"
                >
                  <Icono
                    className={`w-6 h-6 mb-1 transition-colors ${
                      activo ? `${paso.color}` : 'text-gray-400'
                    }`}
                  />
                  <span
                    className={`text-xs ${
                      activo ? `${paso.color}` : 'text-gray-500'
                    }`}
                  >
                    {paso.estado}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Barra de progreso visual */}
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full ${colorBarra()} transition-all duration-500`}
              style={{ width: `${progreso()}%` }}
            />
          </div>
        </div>
      )}
    </div>
    {modalPago.abierto && (
      <ModalConfirmacionPago
      onConfirmar={modalPago.onConfirmar}
      onCancelar={modalPago.onCancelar}
      id={_id}
    />
    )}
    
    </>
  );
};

export default DetalleDomi;
