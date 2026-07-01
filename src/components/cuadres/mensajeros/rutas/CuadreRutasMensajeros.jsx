import { useState, useEffect } from "react";
import { ChevronDown, ChevronUp, Calendar, DollarSign, Package, Users } from 'lucide-react';

  const CuadreRutasMensajeros = () => {
    const [rutasData, setRutasData] = useState(null);
    
      // Simular datos (en producción vendrían del backend)
      useEffect(() => {
        // Datos de rutas
        setRutasData({
          completados: [
            { id: 1, domi: 'DOM-001', pagoMensajero: 3000, recibidoPor: 'Juan Pérez', valor: 25000 },
            { id: 2, domi: 'DOM-002', pagoMensajero: 3500, recibidoPor: 'María García', valor: 30000 },
            { id: 3, domi: 'DOM-003', pagoMensajero: 2800, recibidoPor: 'Carlos López', valor: 22000 }
          ],
          pendientes: [
            { id: 4, domi: 'DOM-004', estado: 'En camino', pagoMensajero: 3000 },
            { id: 5, domi: 'DOM-005', estado: 'Asignado', pagoMensajero: 2500 }
          ],
          resumenCuadres: [
            { fecha: '2025-10-20', ruta: 'Ruta Norte', mensajeroRecibe: 'Pedro Sánchez', mensajeroEntrega: 'Luis Ramírez' },
            { fecha: '2025-10-19', ruta: 'Ruta Sur', mensajeroRecibe: 'Ana Torres', mensajeroEntrega: 'Miguel Ángel' }
          ]
        });
      }, []);

      const calcularTotalRecibido = () => {
    if (!rutasData) return 0;
    return rutasData.completados.reduce((sum, item) => sum + item.valor, 0);
  };

      const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(value);
  };
    return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tabla de Domicilios Completados */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="bg-green-600 text-white px-6 py-3 flex items-center gap-2">
            <Package size={20} />
            <h3 className="font-semibold">Domicilios Completados</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Domi</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Pago Mensajero</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Recibido Por</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Valor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {rutasData?.completados.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.domi}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{formatCurrency(item.pagoMensajero)}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{item.recibidoPor}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-green-600">{formatCurrency(item.valor)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="bg-green-50 px-6 py-3 border-t border-green-200">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-gray-700">Total Recibido:</span>
              <span className="text-xl font-bold text-green-700">{formatCurrency(calcularTotalRecibido())}</span>
            </div>
          </div>
        </div>

        {/* Tabla de Domicilios Pendientes */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="bg-orange-600 text-white px-6 py-3 flex items-center gap-2">
            <Package size={20} />
            <h3 className="font-semibold">Domicilios Pendientes</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Domi</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Estado</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Pago Mensajero</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {rutasData?.pendientes.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.domi}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-orange-100 text-orange-800">
                        {item.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{formatCurrency(item.pagoMensajero)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/**
       * <div className="px-6 py-3 text-center">
            <button
              onClick={handleCuadrarRuta}
              className="w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-200 cursor-pointer"
            >
              Cuadrar Ruta
            </button>
      </div>

       */}
      
      {/* Resumen de Cuadres */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="bg-blue-600 text-white px-6 py-3 flex items-center gap-2">
          <Calendar size={20} />
          <h3 className="font-semibold">Resumen Cuadres</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Fecha</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Ruta</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Mensajero Recibe</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Mensajero Entrega</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {rutasData?.resumenCuadres.map((item, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-900">{item.fecha}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.ruta}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{item.mensajeroRecibe}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{item.mensajeroEntrega}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )};

  export default CuadreRutasMensajeros
