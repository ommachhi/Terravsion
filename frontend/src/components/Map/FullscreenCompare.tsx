import React from 'react';
import { createPortal } from 'react-dom';
import { CompareSlider } from './CompareSlider';
import type { LayerKey } from '../../utils/nasa-gibs';

interface Props {
  open: boolean;
  onClose: () => void;
  latitude: number;
  longitude: number;
  yearA: number;
  yearB: number;
  activeLayer: LayerKey;
  cloudCover: number;
  preferHistoricalImagery?: boolean;
  leftImageryUrl?: string | null;
  rightImageryUrl?: string | null;
  leftImageryMaxNativeZoom?: number;
  rightImageryMaxNativeZoom?: number;
  imageryOpacity?: number;
  imageryMaxNativeZoom?: number;
}

export const FullscreenCompare: React.FC<Props> = ({
  open,
  onClose,
  latitude,
  longitude,
  yearA,
  yearB,
  activeLayer,
  cloudCover,
  preferHistoricalImagery,
  leftImageryUrl,
  rightImageryUrl,
  leftImageryMaxNativeZoom,
  rightImageryMaxNativeZoom,
  imageryOpacity = 1,
  imageryMaxNativeZoom = 9,
}) => {
  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] bg-[#0d1117] flex flex-col">
      <div className="flex h-14 items-center justify-between border-b border-white/10 px-5">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-white">Fullscreen Compare</span>
          <span className="text-xs text-white/50">{yearA} vs {yearB}</span>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-white hover:bg-white/10 transition"
        >
          ✕ Close
        </button>
      </div>
      <div className="flex-1" style={{ minHeight: 0 }}>
        <CompareSlider
          latitude={latitude}
          longitude={longitude}
          yearA={yearA}
          yearB={yearB}
          activeLayer={activeLayer}
          cloudCover={cloudCover}
          preferHistoricalImagery={preferHistoricalImagery}
          leftImageryUrl={leftImageryUrl}
          rightImageryUrl={rightImageryUrl}
          leftImageryMaxNativeZoom={leftImageryMaxNativeZoom}
          rightImageryMaxNativeZoom={rightImageryMaxNativeZoom}
          imageryOpacity={imageryOpacity}
          imageryMaxNativeZoom={imageryMaxNativeZoom}
          height="h-full"
        />
      </div>
    </div>,
    document.body
  );
};

export default FullscreenCompare;
