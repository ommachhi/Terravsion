import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { Button } from '../UI/Button';
import { MapViewer } from './MapViewer';
import { GIBS_YEAR_OPTIONS, getNasaGibsUrl, type LayerKey } from '../../utils/nasa-gibs';
import { useHistoricalImagery } from '../../hooks';

interface TimelinePlayerProps {
  latitude: number;
  longitude: number;
  bounds?: [number, number, number, number] | null;
  activeLayer: LayerKey;
  cloudCover: number;
  imageryOpacity?: number;
  imageryMaxNativeZoom?: number;
  height?: string;
  minYear?: number;
  maxYear?: number;
  onPixelData?: (data: any | null) => void;
  onPixelLoadingChange?: (loading: boolean) => void;
  overlayOpacity: number;
  overlayUrl?: string | null;
  threshold: number;
  onOverlayOpacityChange: (value: number) => void;
  onThresholdChange: (value: number) => void;
  clickedPixel?: any | null;
}

export const TimelinePlayer: React.FC<TimelinePlayerProps> = ({
  latitude,
  longitude,
  bounds = null,
  activeLayer,
  cloudCover,
  imageryOpacity = 1,
  imageryMaxNativeZoom = 9,
  height = 'h-full',
  minYear = 1984,
  maxYear = 2024,
  onPixelData,
  onPixelLoadingChange,
  overlayOpacity,
  overlayUrl = null,
  threshold,
  onOverlayOpacityChange,
  onThresholdChange,
  clickedPixel,
}) => {
  const availableYears = useMemo(
    () => GIBS_YEAR_OPTIONS.filter((year) => year >= minYear && year <= maxYear),
    [maxYear, minYear]
  );
  const [yearIndex, setYearIndex] = useState(() =>
    Math.max(0, availableYears.findIndex((year) => year === 2000))
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1500);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    if (yearIndex >= availableYears.length) {
      setYearIndex(Math.max(0, availableYears.length - 1));
    }
  }, [availableYears, yearIndex]);

  const currentYear = availableYears[Math.max(0, Math.min(yearIndex, availableYears.length - 1))];
  const useLandsatHistoricalImagery = activeLayer === 'trueColor' || activeLayer === 'satellite';
  const historicalImagery = useHistoricalImagery(latitude, longitude, currentYear, activeLayer, cloudCover);
  const imageryUrl = useLandsatHistoricalImagery
    ? historicalImagery.imageUrl
    : getNasaGibsUrl(activeLayer, currentYear, { cloudCover });
  const resolvedMaxNativeZoom = useLandsatHistoricalImagery ? historicalImagery.maxNativeZoom : imageryMaxNativeZoom;

  const handleNext = () => {
    setYearIndex((index) => (index < availableYears.length - 1 ? index + 1 : index));
  };

  const handlePrevious = () => {
    setYearIndex((index) => (index > 0 ? index - 1 : index));
  };

  useEffect(() => {
    if (!isPlaying) {
      return;
    }

    const interval = window.setInterval(() => {
      setYearIndex((index) => (index < availableYears.length - 1 ? index + 1 : 0));
    }, speed);

    return () => window.clearInterval(interval);
  }, [availableYears.length, isPlaying, speed]);

  useEffect(() => {
    setIsFading(true);
    const timeout = window.setTimeout(() => setIsFading(false), 260);
    return () => window.clearTimeout(timeout);
  }, [activeLayer, cloudCover, currentYear]);

  return (
    <div className={`${height} flex w-full flex-col gap-4`}>
      <div
        className={`relative mb-0 flex-1 overflow-hidden rounded-2xl border border-white/10 transition-opacity duration-300 ${
          isFading ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="absolute top-0 left-0 right-0 h-1 z-[600] bg-white/10">
          <div
            className="h-full bg-[#22c55e] transition-all duration-300"
            style={{ width: `${((yearIndex) / (availableYears.length - 1)) * 100}%` }}
          />
        </div>
        <MapViewer
          latitude={latitude}
          longitude={longitude}
          imageryUrl={imageryUrl}
          imageryOpacity={imageryOpacity}
          imageryMaxNativeZoom={resolvedMaxNativeZoom}
          imageryCacheKey={currentYear}
          zoom={9}
          height="h-full"
          bounds={bounds}
          overlayUrl={overlayUrl}
          overlayOpacity={overlayOpacity}
          onPixelData={onPixelData}
          onPixelLoadingChange={onPixelLoadingChange}
          clickedPixel={clickedPixel}
        />
        <div className="year-badge absolute bottom-3 left-3 z-[500] pointer-events-none">
          {currentYear}
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-white/10 bg-[#111827]/90 p-4 backdrop-blur-xl">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm font-medium text-[#f0f0f0]">
            <span>Timeline</span>
            <span className="text-[#9ca3af]">{currentYear}</span>
          </div>
          <input
            type="range"
            min={0}
            max={Math.max(0, availableYears.length - 1)}
            step={1}
            value={yearIndex}
            onChange={(event) => setYearIndex(Number(event.target.value))}
            className="tv-slider w-full"
          />
          <div className="flex justify-between text-[11px] text-[#9ca3af]">
            <span>{availableYears[0]}</span>
            <span>{availableYears[availableYears.length - 1]}</span>
          </div>
        </div>

        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="ghost"
              icon={<SkipBack size={16} />}
              onClick={handlePrevious}
              disabled={yearIndex === 0}
            >
              Prev
            </Button>
            <Button
              size="sm"
              variant="primary"
              icon={isPlaying ? <Pause size={16} /> : <Play size={16} />}
              onClick={() => setIsPlaying((value) => !value)}
            >
              {isPlaying ? 'Pause' : 'Play'}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              icon={<SkipForward size={16} />}
              onClick={handleNext}
              disabled={yearIndex === availableYears.length - 1}
            >
              Next
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[#9ca3af]">Speed</span>
            <select
              value={speed}
              onChange={(event) => setSpeed(Number(event.target.value))}
              className="tv-select rounded-lg px-3 py-1.5 text-sm"
            >
              <option value={2500}>Slow</option>
              <option value={1500}>Normal</option>
              <option value={800}>Fast</option>
            </select>
          </div>
        </div>

        <div className="grid gap-3 border-t border-white/10 pt-3 md:grid-cols-2">
          <label className="space-y-2 text-xs text-[#9ca3af]">
            <span className="flex items-center justify-between">
              <span>Overlay Opacity</span>
              <span>{Math.round(overlayOpacity * 100)}%</span>
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={overlayOpacity}
              onChange={(event) => onOverlayOpacityChange(Number(event.target.value))}
              className="tv-slider w-full"
            />
          </label>
          <label className="space-y-2 text-xs text-[#9ca3af]">
            <span className="flex items-center justify-between">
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
      </div>
    </div>
  );
};
