import React, { useEffect, useState } from 'react';
import axios from 'axios';
import clsx from 'clsx';
import {
  ChevronLeft,
  Loader2,
  Search,
  X,
  Calendar,
  ChevronDown,
  ArrowLeftRight,
  Columns,
  Split,
  Clock,
  Download,
} from 'lucide-react';
import { Button, Input, WeatherWidget } from '../UI';
import {
  GIBS_YEAR_OPTIONS,
  getLayerMinimumYear,
  getLayerSupportNote,
  type LayerKey,
} from '../../utils/nasa-gibs';

interface Location {
  lat: number;
  lng: number;
  name: string;
}

interface NominatimResult {
  lat: string;
  lon: string;
  display_name: string;
  boundingbox?: string[];
  place_id?: number;
}

interface SidebarProps {
  location?: Location;
  onLocationChange?: (location: Location) => void;
  onYearAChange?: (year: number) => void;
  onYearBChange?: (year: number) => void;
  onLayerChange?: (layer: LayerKey) => void;
  onCloudCoverChange?: (value: number) => void;
  onOpacityChange?: (value: number) => void;
  activeLayer?: LayerKey;
  cloudCover?: number;
  opacity?: number;
  yearA?: number;
  yearB?: number;
  showOverlayControls?: boolean;
  overlayVisible?: boolean;
  overlayOpacity?: number;
  threshold?: number;
  onOverlayVisibleChange?: (visible: boolean) => void;
  onOverlayOpacityChange?: (value: number) => void;
  onThresholdChange?: (value: number) => void;
  onAnalyze?: () => void;
  isLoading?: boolean;
  analyzeDisabled?: boolean;
  analyzeStatusText?: string | null;
  isCollapsed?: boolean;
  onCollapseChange?: (collapsed: boolean) => void;
  mode?: 'sideBySide' | 'swipe' | 'timeline';
  onModeChange?: (mode: 'sideBySide' | 'swipe' | 'timeline') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  location,
  onLocationChange,
  onYearAChange,
  onYearBChange,
  onLayerChange,
  onCloudCoverChange,
  onOpacityChange,
  activeLayer = 'trueColor',
  cloudCover,
  opacity,
  yearA: yearAProp,
  yearB: yearBProp,
  showOverlayControls = true,
  overlayVisible = true,
  overlayOpacity = 0.7,
  threshold = 60,
  onOverlayVisibleChange,
  onOverlayOpacityChange,
  onThresholdChange,
  onAnalyze,
  isLoading = false,
  analyzeDisabled = false,
  analyzeStatusText = null,
  isCollapsed: isCollapsedProp,
  onCollapseChange,
  mode = 'sideBySide',
  onModeChange,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(isCollapsedProp ?? false);

  useEffect(() => {
    if (isCollapsedProp !== undefined) {
      setIsCollapsed(isCollapsedProp);
    }
  }, [isCollapsedProp]);

  const handleToggleCollapse = () => {
    const nextVal = !isCollapsed;
    setIsCollapsed(nextVal);
    onCollapseChange?.(nextVal);
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<NominatimResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState('');
  const [yearA, setYearA] = useState(yearAProp ?? 2000);
  const [yearB, setYearB] = useState(yearBProp ?? 2024);
  const [searchError, setSearchError] = useState<string | null>(null);

  useEffect(() => {
    if (location?.name) {
      setSelectedLocation(location.name);
    }
  }, [location]);

  useEffect(() => {
    if (typeof yearAProp === 'number') {
      setYearA(yearAProp);
    }
  }, [yearAProp]);

  useEffect(() => {
    if (typeof yearBProp === 'number') {
      setYearB(yearBProp);
    }
  }, [yearBProp]);

  useEffect(() => {
    const query = searchQuery.trim();
    if (query.length < 3) {
      setSearchResults([]);
      setSearchError(null);
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    const debounceId = window.setTimeout(async () => {
      setIsSearching(true);
      try {
        const response = await axios.get<NominatimResult[]>(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5&addressdetails=1`,
          {
            headers: {
              'Accept-Language': 'en',
              'User-Agent': 'TerraVision/1.0',
            },
            signal: controller.signal,
          }
        );

        setSearchResults(response.data);
        setSearchError(response.data.length ? null : 'No location found');
      } catch (error) {
        if (!axios.isCancel(error)) {
          console.error('Nominatim API error', error);
          setSearchResults([]);
          setSearchError('No location found');
        }
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => {
      window.clearTimeout(debounceId);
      controller.abort();
    };
  }, [searchQuery]);

  const handleSelectLocation = (result: NominatimResult) => {
    const bboxArray = result.boundingbox;
    let bbox: [number, number, number, number] | undefined;

    if (bboxArray && bboxArray.length === 4) {
      const [s, n, w, e] = bboxArray.map(parseFloat);
      bbox = [s, n, w, e]; // store as [south, north, west, east]
    }

    const nextLocation: Location & { bbox?: [number, number, number, number] } = {
      lat: parseFloat(result.lat),
      lng: parseFloat(result.lon),
      name: result.display_name,
    };

    if (bbox) {
      nextLocation.bbox = bbox;
    }

    setSelectedLocation(nextLocation.name);
    setSearchQuery('');
    setSearchResults([]);
    setSearchError(null);
    onLocationChange?.(nextLocation);
  };

  const handleSwapYears = () => {
    const swappedA = yearB;
    const swappedB = yearA;
    setYearA(swappedA);
    setYearB(swappedB);
    onYearAChange?.(swappedA);
    onYearBChange?.(swappedB);
  };

  const yearChoices = [...GIBS_YEAR_OPTIONS];
  const yearAOptions = yearChoices.filter((candidate) => candidate < yearB);
  const yearBOptions = yearChoices.filter((candidate) => candidate > yearA);
  const supportFloor = getLayerMinimumYear(activeLayer);
  const showSupportNote = yearA < supportFloor || yearB < supportFloor;

  const _unused = {
    onCloudCoverChange,
    onOpacityChange,
    cloudCover,
    opacity,
    showOverlayControls,
    overlayVisible,
    overlayOpacity,
    threshold,
    onOverlayVisibleChange,
    onOverlayOpacityChange,
    onThresholdChange,
    analyzeStatusText,
    selectedLocation,
  };
  if (!!_unused) {
    // Touch variables to bypass TS unused rules
  }

  return (
    <>
      <div
        className={clsx(
          'fixed left-0 top-16 bottom-0 z-30 border-r border-white/10 bg-[#0c101b]/98 backdrop-blur-2xl transition-all duration-300',
          isCollapsed ? 'w-0 md:w-0' : 'w-full md:w-[340px]',
          'overflow-y-auto'
        )}
      >
        <div className="space-y-6 p-5" style={{ display: isCollapsed ? 'none' : 'block' }}>
          {/* Location Section */}
          <div className="relative">
            <h3 className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold mb-2.5">Location</h3>
            <div className="relative">
              <Input
                placeholder="Search location..."
                icon={
                  isSearching ? (
                    <Loader2 size={15} className="animate-spin text-[#22c55e]" />
                  ) : (
                    <Search size={15} className="text-gray-400" />
                  )
                }
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="pr-10 border-white/10 bg-white/[0.02] text-sm rounded-lg"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSearchResults([]);
                    setSearchError(null);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}

              {(searchResults.length > 0 || searchError) && (
                <div className="absolute left-0 right-0 top-full z-50 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-white/15 bg-[#0f1422] shadow-2xl">
                  {searchResults.length > 0 ? (
                    searchResults.map((result) => (
                      <button
                        key={result.place_id}
                        type="button"
                        onClick={() => handleSelectLocation(result)}
                        className="w-full border-b border-white/5 px-3.5 py-2.5 text-left text-xs text-[#d1d5db] transition-colors hover:bg-white/[0.06] last:border-0"
                      >
                        {result.display_name}
                      </button>
                    ))
                  ) : (
                    <div className="px-3.5 py-2.5 text-xs text-[#9ca3af]">{searchError}</div>
                  )}
                </div>
              )}
            </div>

            {location && (
              <div className="mt-2 text-xs text-gray-400 font-mono tracking-tight">
                {location.lat.toFixed(4)}° N, {location.lng.toFixed(4)}° E
              </div>
            )}
            
            {location && (
              <div className="mt-3.5">
                <WeatherWidget 
                  lat={location.lat} 
                  lng={location.lng} 
                  locationName={location.name} 
                />
              </div>
            )}
          </div>

          {/* Time Period Section */}
          <div className="space-y-4">
            <h3 className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">Time Period</h3>
            <div className="space-y-3">
              <label className="block">
                <span className="text-[10px] text-gray-500 font-medium mb-1 block">Earlier Date</span>
                <div className="relative">
                  <select
                    value={yearA}
                    onChange={(event) => {
                      const nextYear = Number(event.target.value);
                      setYearA(nextYear);
                      onYearAChange?.(nextYear);
                    }}
                    className="w-full rounded-lg border border-white/10 bg-white/[0.02] px-3.5 py-2 text-sm text-[#d1d5db] focus:border-[#22c55e]/50 focus:outline-none appearance-none"
                  >
                    {yearAOptions.map((year) => (
                      <option key={year} value={year} className="bg-[#0f1422] text-white">
                        5 Jan {year}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-gray-400">
                    <Calendar size={13} />
                    <ChevronDown size={13} />
                  </div>
                </div>
              </label>

              <label className="block">
                <span className="text-[10px] text-gray-500 font-medium mb-1 block">Later Date</span>
                <div className="relative">
                  <select
                    value={yearB}
                    onChange={(event) => {
                      const nextYear = Number(event.target.value);
                      setYearB(nextYear);
                      onYearBChange?.(nextYear);
                    }}
                    className="w-full rounded-lg border border-white/10 bg-white/[0.02] px-3.5 py-2 text-sm text-[#d1d5db] focus:border-[#22c55e]/50 focus:outline-none appearance-none"
                  >
                    {yearBOptions.map((year) => (
                      <option key={year} value={year} className="bg-[#0f1422] text-white">
                        20 May {year}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-gray-400">
                    <Calendar size={13} />
                    <ChevronDown size={13} />
                  </div>
                </div>
              </label>
            </div>

            <div className="flex gap-2.5 pt-1">
              <Button
                variant="primary"
                onClick={onAnalyze}
                isLoading={isLoading}
                disabled={analyzeDisabled}
                className="flex-1 justify-center py-2.5 bg-[#059669] hover:bg-[#047857] text-white font-medium rounded-lg text-sm border-0 shadow-lg shadow-emerald-950/20"
              >
                Compare
              </Button>
              <button
                type="button"
                onClick={handleSwapYears}
                className="p-2.5 rounded-lg border border-[#10b981]/40 hover:bg-[#10b981]/10 text-[#10b981] transition-all flex items-center justify-center w-[44px]"
                title="Swap Years"
              >
                <ArrowLeftRight size={15} />
              </button>
            </div>

            {showSupportNote && (
              <div className="rounded-xl border border-amber-400/10 bg-amber-400/[0.03] px-3 py-2.5 text-xs text-amber-200">
                {getLayerSupportNote(activeLayer)}
              </div>
            )}
          </div>

          {/* View Mode Section */}
          <div className="space-y-2.5">
            <h3 className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">View Mode</h3>
            <div className="space-y-2">
              {[
                { key: 'sideBySide', label: 'Side by Side', icon: <Columns size={15} /> },
                { key: 'swipe', label: 'Swipe', icon: <Split size={15} /> },
                { key: 'timeline', label: 'Timeline', icon: <Clock size={15} /> },
              ].map((item) => {
                const isActive = mode === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onModeChange?.(item.key as any)}
                    className={clsx(
                      "w-full flex items-center gap-3 px-4 py-3 rounded-lg border text-left text-sm transition-all duration-200",
                      isActive
                        ? "border-[#10b981] bg-[#10b981]/5 text-white font-medium shadow-md shadow-emerald-950/20"
                        : "border-white/5 bg-white/[0.01] text-gray-400 hover:bg-white/[0.04] hover:text-white"
                    )}
                  >
                    <span className={clsx(isActive ? "text-[#10b981]" : "text-gray-500")}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Map Layers Section */}
          <div className="space-y-2.5">
            <h3 className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">Map Layers</h3>
            <div className="space-y-2">
              {[
                { key: 'satellite', label: 'High-Res Satellite' },
                { key: 'trueColor', label: 'True Color' },
                { key: 'ndvi', label: 'NDVI' },
                { key: 'urban', label: 'Urban Detection' },
                { key: 'water', label: 'Water Bodies' },
              ].map((layer) => (
                <div
                  key={layer.key}
                  className={clsx(
                    "flex items-center justify-between p-3 rounded-lg border text-left text-sm transition-all select-none",
                    layer.disabled
                      ? "opacity-40 cursor-not-allowed border-white/5 bg-transparent"
                      : "cursor-pointer border-white/5 bg-white/[0.01] hover:bg-white/[0.03]",
                    activeLayer === layer.key && "border-[#10b981]/40 bg-[#10b981]/5"
                  )}
                  onClick={() => {
                    if (!layer.disabled) {
                      onLayerChange?.(layer.key as LayerKey);
                    }
                  }}
                >
                  <span className={clsx("font-medium", activeLayer === layer.key ? "text-white" : "text-gray-400")}>
                    {layer.label}
                  </span>
                  <div
                    className={clsx(
                      "h-[18px] w-[18px] rounded border flex items-center justify-center transition-all",
                      activeLayer === layer.key
                        ? "border-[#10b981] bg-[#10b981] text-black"
                        : "border-white/20 bg-transparent"
                    )}
                  >
                    {activeLayer === layer.key && (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                        className="h-3 w-3"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Download Button Section */}
          <div className="pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById('download-report-btn');
                if (el) el.click();
                else alert('Persist and export this comparative satellite imagery analysis to PDF format');
              }}
              className="w-full flex items-center justify-center gap-2 border border-[#10b981]/50 hover:bg-[#10b981]/10 text-[#10b981] py-3 font-semibold text-sm rounded-lg transition-all"
            >
              <Download size={14} />
              Download Comparison
            </button>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleToggleCollapse}
        className="hidden md:flex fixed top-20 z-20 rounded-r-xl border border-white/10 bg-[#0c101b] p-2.5 transition-all hover:bg-white/[0.04]"
        style={{ left: isCollapsed ? '0px' : '340px' }}
      >
        <ChevronLeft
          size={15}
          className={clsx('text-white transition-transform', isCollapsed && 'rotate-180')}
        />
      </button>

      <button
        type="button"
        onClick={handleToggleCollapse}
        className="fixed left-4 top-20 z-40 rounded-lg border border-white/10 bg-[#0c101b] p-2.5 transition-all hover:bg-white/[0.04] md:hidden"
        aria-label="Toggle sidebar"
      >
        <ChevronLeft
          size={15}
          className={clsx('text-white transition-transform', isCollapsed && 'rotate-180')}
        />
      </button>

      {!isCollapsed && (
        <div
          className="fixed inset-0 top-16 z-20 bg-black/50 md:hidden"
          onClick={() => setIsCollapsed(true)}
        />
      )}
    </>
  );
};
