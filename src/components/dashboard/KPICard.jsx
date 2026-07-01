import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const KPICard = ({
  titulo,
  valor,
  cambio,
  icono: Icono,
  iconoBg,
  iconoColor,
  descripcion,
  invertirCambio = false,
}) => {
  const sinCambio = cambio === 0 || cambio === null || cambio === undefined;
  const positivo  = invertirCambio ? cambio < 0 : cambio > 0;
  const negativo  = invertirCambio ? cambio > 0 : cambio < 0;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col gap-4 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconoBg}`}>
          <Icono size={17} className={iconoColor} strokeWidth={2} />
        </div>
        {!sinCambio ? (
          <span className={`inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-1 rounded-full ${
            positivo ? 'bg-green-50 text-green-700' :
            negativo ? 'bg-red-50 text-red-600'    :
                       'bg-gray-100 text-gray-500'
          }`}>
            {positivo ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
            {Math.abs(cambio)}%
          </span>
        ) : (
          <span className="inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-1 rounded-full bg-gray-100 text-gray-400">
            <Minus size={10} />
          </span>
        )}
      </div>

      <div>
        <p className="text-[1.6rem] font-extrabold text-gray-900 leading-none tracking-tight">{valor}</p>
        <p className="text-xs font-semibold text-gray-500 mt-1.5 uppercase tracking-wide">{titulo}</p>
        {descripcion && <p className="text-xs text-gray-400 mt-0.5">{descripcion}</p>}
      </div>
    </div>
  );
};

export default KPICard;