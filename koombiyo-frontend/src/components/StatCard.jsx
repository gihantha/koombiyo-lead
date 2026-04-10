import React from 'react';

function StatCard({ label, value, icon, color = 'orange' }) {
  const colorClasses = {
    orange: 'border-orange-500 text-orange-500',
    blue: 'border-blue-500 text-blue-500',
    green: 'border-green-500 text-green-500',
    gray: 'border-gray-500 text-gray-500',
  };
  
  return (
    <div className={`bg-white rounded-xl shadow-md p-5 flex items-center gap-4 border-l-4 ${colorClasses[color]}`}>
      <div className={`text-3xl ${colorClasses[color]}`}>{icon}</div>
      <div>
        <div className="text-sm text-gray-500 font-medium">{label}</div>
        <div className="text-2xl font-bold text-gray-800">{value}</div>
      </div>
    </div>
  );
}

export default StatCard;