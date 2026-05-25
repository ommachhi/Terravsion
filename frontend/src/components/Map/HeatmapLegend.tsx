import React from 'react';

export const HeatmapLegend: React.FC = () => {
  return (
    <div className="p-2 w-40 bg-black/50 backdrop-blur-sm border border-white/10 rounded-lg text-xs text-white">
      <div className="font-semibold mb-1">Change Intensity</div>
      <div className="h-3 w-full bg-gradient-to-r from-blue-500 via-yellow-400 to-red-600 rounded" />
      <div className="flex justify-between mt-1 text-[11px] text-white/70">
        <span>Low</span>
        <span>High</span>
      </div>
    </div>
  );
};

export default HeatmapLegend;
