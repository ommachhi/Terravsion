import React from 'react';

interface Props {
  visible: boolean;
  onToggle: () => void;
  opacity: number;
  onOpacityChange: (value: number) => void;
  threshold: number;
  onThresholdChange: (value: number) => void;
}

export const OverlayControls: React.FC<Props> = ({
  visible,
  onToggle,
  opacity,
  onOpacityChange,
  threshold,
  onThresholdChange,
}) => {
  return (
    <div className="space-y-4 rounded-2xl border border-[#2d3748] bg-[#1a1f2e] p-4 shadow-xl">
      <div className="flex items-center justify-between">
        <div>
          <h5 className="text-sm font-semibold text-[#f0f0f0]">Change Overlay</h5>
          <p className="mt-1 text-xs text-[#9ca3af]">
            Tune the generated heatmap without covering the map viewport.
          </p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-[#f0f0f0] transition hover:bg-white/[0.08]"
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      </div>

      <label className="space-y-2">
        <span className="flex items-center justify-between text-xs text-[#9ca3af]">
          <span>Overlay Opacity</span>
          <span>{Math.round(opacity * 100)}%</span>
        </span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={opacity}
          onChange={(event) => onOpacityChange(Number(event.target.value))}
          className="tv-slider w-full"
        />
      </label>

      <label className="space-y-2">
        <span className="flex items-center justify-between text-xs text-[#9ca3af]">
          <span>Sensitivity</span>
          <span>{threshold}</span>
        </span>
        <input
          type="range"
          min={0}
          max={255}
          step={1}
          value={threshold}
          onChange={(event) => onThresholdChange(Number(event.target.value))}
          className="tv-slider w-full"
        />
      </label>
    </div>
  );
};

export default OverlayControls;
