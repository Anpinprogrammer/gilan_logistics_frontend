import { useState } from "react";
import ResumenClientesPendientes from "../../components/cuadres/clientes/ResumenClientesPendientes";
import HistorialCuadresCliente from "../../components/cuadres/clientes/HistorialCuadresCliente";

const CuadresClientesTest = () => {
  const [status, setStatus] = useState("resumen-clientes");

  const tabBaseClasses = "text-lg font-semibold px-6 py-3 cursor-pointer transition-all duration-300";
  const tabActiveClasses = "text-white border-b-2 border-[#2291B9]";
  const tabInactiveClasses = "text-gray-400 hover:text-gray-200 border-b-2 border-transparent hover:border-gray-500";

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center border-b border-gray-700 mb-6 bg-[#383838] rounded-t-xl shadow-lg">
        <button
          onClick={() => setStatus("resumen-clientes")}
          className={`${tabBaseClasses} ${status === "resumen-clientes" ? tabActiveClasses : tabInactiveClasses}`}
        >
          Cuentas por Cobrar
        </button>
        <button
          onClick={() => setStatus("cuadrar-clientes")}
          className={`${tabBaseClasses} ${status === "cuadrar-clientes" ? tabActiveClasses : tabInactiveClasses}`}
        >
          Cuadres de Clientes
        </button>
      </div>

      <div className="mt-6">
        {status === "resumen-clientes" ? (
          <ResumenClientesPendientes />
        ) : (
          <HistorialCuadresCliente />
        )}
      </div>
    </div>
  );
};

export default CuadresClientesTest;