// src/components/StatsCard.jsx
import React from 'react';

const StatsCard = ({ title, value, icon, bgColor = 'bg-blue-500', trend, trendType }) => {
  const monetaryKeywords = ['Ingresos', 'Deudas', 'Pagos', 'Recibir', 'Revenue'];

  const isMonetary = (title) => 
    monetaryKeywords.some(keyword => title.includes(keyword));

  const formattedValue = (() => {
    if (typeof value !== 'number') return value;
    if (isMonetary(title)) {
      return `$${value.toLocaleString('es-CO')}`;
    }
    return value.toLocaleString('es-CO');
  })();

  return (
    <div className={`flex items-center p-4 ${bgColor} rounded-xl shadow-md text-white transition duration-300 ease-in-out hover:shadow-xl`}>
      <div className="hidden lg:block rounded-full bg-opacity-20 mr-4">
        {icon} 
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium opacity-80">{title}</p>
        <p className="text-3xl lg:text-xl font-bold">{formattedValue}</p>
        {trend !== undefined && (
          <div className={`text-xs mt-1 ${trendType === 'up' ? 'text-green-200' : 'text-red-200'}`}>
            {trendType === 'up' ? '↑' : '↓'} {Math.abs(trend)}% vs anterior
          </div>
        )}
      </div>
    </div>
  );
};

export default StatsCard;