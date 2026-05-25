import React, { useEffect, useState } from 'react';
import { Droplets, Eye, EyeOff, Flame, Trees } from 'lucide-react';
import clsx from 'clsx';
import { Slider } from '../UI/Slider';
import type { LayerKey } from '../../utils/nasa-gibs';

interface LayerControlsProps {
  activeLayer?: LayerKey;
  cloudCover?: number;
  opacity?: number;
  onLayerChange?: (layer: LayerKey) => void;
  onCloudCoverChange?: (value: number) => void;
  onOpacityChange?: (value: number) => void;
}

const LAYERS: Array<{
  type: LayerKey;
  label: string;
  icon: React.ReactNode;
  legend?: React.ReactNode;
}> = [
  { type: 'satellite', label: 'High-Res Satellite', icon: <Eye size={16} /> },
  { type: 'trueColor', label: 'True Color', icon: <Eye size={16} /> },
  {
    type: 'ndvi',
    label: 'NDVI',
    icon: <Trees size={16} />,
    legend: (
      <div className="mt-3 space-y-2 text-xs text-[#9ca3af]">
        <div className="h-2 rounded-full bg-gradient-to-r from-red-500 via-yellow-400 to-green-500" />
        <div className="flex justify-between">
          <span>Low vegetation</span>
          <span>High vegetation</span>
        </div>
      </div>
    ),
  },
  {
    type: 'urban',
    label: 'Urban Detection',
    icon: <Flame size={16} />,
    legend: (
      <div className="mt-3 space-y-2 text-xs text-[#9ca3af]">
        <div className="h-2 rounded-full bg-gradient-to-r from-slate-500 via-orange-400 to-red-600" />
        <div className="flex justify-between">
          <span>Rural</span>
          <span>Urban core</span>
        </div>
      </div>
    ),
  },
  {
    type: 'water',
    label: 'Water Mask',
    icon: <Droplets size={16} />,
    legend: (
      <div className="mt-3 flex items-center gap-2 text-xs text-[#9ca3af]">
        <span className="inline-block h-3 w-3 rounded-sm bg-sky-500" />
        <span>Water bodies</span>
      </div>
    ),
  },
];

export const LayerControls: React.FC<LayerControlsProps> = ({
  activeLayer = 'trueColor',
  cloudCover = 50,
  opacity = 100,
  onLayerChange,
  onCloudCoverChange,
  onOpacityChange,
}) => {
  const [localLayer, setLocalLayer] = useState<LayerKey>(activeLayer);
  const [localCloudCover, setLocalCloudCover] = useState(cloudCover);
  const [localOpacity, setLocalOpacity] = useState(opacity);

  useEffect(() => setLocalLayer(activeLayer), [activeLayer]);
  useEffect(() => setLocalCloudCover(cloudCover), [cloudCover]);
  useEffect(() => setLocalOpacity(opacity), [opacity]);

  useEffect(() => {
    const timeout = window.setTimeout(() => onCloudCoverChange?.(localCloudCover), 40);
    return () => window.clearTimeout(timeout);
  }, [localCloudCover, onCloudCoverChange]);

  useEffect(() => {
    const timeout = window.setTimeout(() => onOpacityChange?.(localOpacity), 40);
    return () => window.clearTimeout(timeout);
  }, [localOpacity, onOpacityChange]);

  return (
    <div className="space-y-4 rounded-2xl border border-[#2d3748] bg-[#1a1f2e] p-4 shadow-xl">
      <div>
        <h3 className="mb-3 text-sm font-semibold text-[#f0f0f0]">Layers</h3>
        <div className="space-y-2">
          {LAYERS.map((layer) => (
            <button
              key={layer.type}
              type="button"
              onClick={() => {
                setLocalLayer(layer.type);
                onLayerChange?.(layer.type);
              }}
              className={clsx(
                'w-full rounded-xl border px-3 py-2.5 text-left transition-all duration-200',
                'flex items-center gap-3',
                localLayer === layer.type
                  ? 'border-[#22c55e]/40 bg-[#22c55e]/10'
                  : 'border-[#2d3748] bg-white/[0.03] hover:bg-white/[0.06]'
              )}
            >
              <span
                className={clsx(
                  'flex h-8 w-8 items-center justify-center rounded-lg border',
                  localLayer === layer.type
                    ? 'border-[#22c55e]/30 bg-[#22c55e]/15 text-[#22c55e]'
                    : 'border-white/10 bg-white/[0.03] text-[#9ca3af]'
                )}
              >
                {localLayer === layer.type ? <Eye size={16} /> : layer.icon || <EyeOff size={16} />}
              </span>
              <span
                className={clsx(
                  'text-sm font-medium',
                  localLayer === layer.type ? 'text-[#f0f0f0]' : 'text-[#d1d5db]'
                )}
              >
                {layer.label}
              </span>
            </button>
          ))}
        </div>
        {LAYERS.find((layer) => layer.type === localLayer)?.legend}
      </div>

      <div className="border-t border-white/10 pt-4">
        <Slider
          label="Cloud Cover Threshold"
          value={localCloudCover}
          onChange={setLocalCloudCover}
          min={0}
          max={100}
          step={5}
          unit="%"
        />
        <div className="mt-1 text-[11px] text-[#9ca3af]">
          Lower value = searches for the clearest tile available in that year.
        </div>
      </div>

      <div>
        <Slider
          label="Imagery Opacity"
          value={localOpacity}
          onChange={setLocalOpacity}
          min={0}
          max={100}
          step={5}
          unit="%"
        />
      </div>
    </div>
  );
};
