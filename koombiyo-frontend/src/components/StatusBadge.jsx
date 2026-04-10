import React from 'react';

const colors = {
  New: 'bg-gray-200 text-gray-700',
  Contacted: 'bg-blue-100 text-blue-800',
  Converted: 'bg-green-500 text-white',
};

function StatusBadge({ status }) {
  return (
    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-200 text-gray-700'}`}>
      {status}
    </span>
  );
}

export default StatusBadge;