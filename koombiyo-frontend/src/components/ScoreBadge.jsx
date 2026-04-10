import React from 'react';

function ScoreBadge({ score }) {
  let color = 'bg-gray-200 text-gray-700';
  let label = score;
  
  if (score >= 4) {
    color = 'bg-orange-500 text-white';
    label = <span className="flex items-center gap-1">🔥 {score}</span>;
  } else if (score >= 2) {
    color = 'bg-yellow-200 text-yellow-800';
  }
  
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${color}`}>
      {label}
    </span>
  );
}

export default ScoreBadge;