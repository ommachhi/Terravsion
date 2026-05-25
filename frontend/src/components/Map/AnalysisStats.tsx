import React from 'react';

interface Props {
  stats?: {
    changedPixels?: number;
    avgIntensity?: number;
    width?: number;
    height?: number;
  } | null;
}

export const AnalysisStats: React.FC<Props> = ({ stats }) => {
  if (!stats) {
    return null;
  }

  const percentChanged =
    stats.width && stats.height
      ? (((stats.changedPixels || 0) / (stats.width * stats.height)) * 100).toFixed(2)
      : '0.00';

  return (
    <div className="rounded-2xl border border-white/10 bg-[#111827]/90 p-4 text-sm text-[#f0f0f0] shadow-xl">
      <div className="mb-3 text-sm font-semibold">Analysis Stats</div>
      <div className="space-y-2 text-[#d1d5db]">
        <div className="flex justify-between gap-4">
          <span className="text-[#9ca3af]">Changed pixels</span>
          <span>{stats.changedPixels ?? 0}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#9ca3af]">Changed area</span>
          <span>{percentChanged}%</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#9ca3af]">Average intensity</span>
          <span>{(stats.avgIntensity || 0).toFixed(1)}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#9ca3af]">Resolution</span>
          <span>
            {stats.width} x {stats.height}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AnalysisStats;
