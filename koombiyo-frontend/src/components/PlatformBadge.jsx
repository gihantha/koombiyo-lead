import React from 'react';

const colors = {
  Facebook: 'bg-blue-600',
  TikTok: 'bg-black',
  Instagram: 'bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500',
};

function PlatformBadge({ platform }) {
  return (
    <span className={`inline-block px-2.5 py-1 rounded-full text-xs text-white font-bold ${colors[platform] || 'bg-gray-400'}`}>
      {platform}
    </span>
  );
}

export default PlatformBadge;