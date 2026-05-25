import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Expand, Menu, Compass, Maximize2, Layers, Ruler } from 'lucide-react';
import { PageLayout } from '../components/Layout/PageLayout';
import { CompareSlider, MapViewer, TimelinePlayer } from '../components/Map';
// Analysis summary UI removed per request
import FullscreenCompare from '../components/Map/FullscreenCompare';
import { Button } from '../components/UI/Button';
import { analyzeChanges } from '../utils/analysis';
import apiClient from '../api/client';
import {
  getGibsRequest,
  getGibsDateCandidates,
  getLayerMaxNativeZoom,
  getLayerMinimumYear,
  getLayerSupportNote,
  probeGibsImagery,
  resolveGibsDate,
  type LayerKey,
} from '../utils/nasa-gibs';
import { saveComparison } from '../utils/storage';
import { useHistoricalImagery } from '../hooks';
// @ts-ignore - worker module
import DiffWorkerUrl from '../workers/diff.worker.ts?url';

type ComparisonMode = 'sideBySide' | 'swipe' | 'timeline';

interface PixelData {
  r: number;
  g: number;
  b: number;
  ndvi: string;
  landCover: string;
  lat: string;
  lng: string;
}

interface ImageryProbeState {
  available: boolean;
  loading: boolean;
}

const rotateCandidates = (candidates: string[], offset: number) =>
  candidates.map((_, index) => candidates[(index + offset) % candidates.length]);

export const AppPage: React.FC = () => {
  const [mode, setMode] = useState<ComparisonMode>('sideBySide');
  const [location, setLocation] = useState<any>({
    lat: 22.3072,
    lng: 73.1812,
    name: 'Vadodara, Gujarat, India',
    bbox: null,
  });
  const [yearA, setYearA] = useState(2000);
  const [yearB, setYearB] = useState(2024);
  const [activeLayer, setActiveLayer] = useState<LayerKey>('trueColor');
  const [cloudCover, setCloudCover] = useState(50);
  const [tileOpacity, setTileOpacity] = useState(100);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [pixelData, setPixelData] = useState<PixelData | null>(null);
  const [pixelLoading, setPixelLoading] = useState(false);
  const [heatmapUrl, setHeatmapUrl] = useState<string | null>(null);
  const [overlayOpacity, setOverlayOpacity] = useState<number>(0.7);
  const [overlayVisible, setOverlayVisible] = useState<boolean>(true);
  const [threshold, setThreshold] = useState<number>(60);
  const [processedOverlay, setProcessedOverlay] = useState<string | null>(null);
  const [analysisStats, setAnalysisStats] = useState<any>(null);
  const [currentBounds, setCurrentBounds] = useState<[number, number, number, number] | null>(location.bbox ?? null);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [dateA, setDateA] = useState(resolveGibsDate('trueColor', yearA, cloudCover));
  const [dateB, setDateB] = useState(resolveGibsDate('trueColor', yearB, cloudCover));
  const [retrySeedA, setRetrySeedA] = useState(0);
  const [retrySeedB, setRetrySeedB] = useState(0);
  const [probeA, setProbeA] = useState<ImageryProbeState>({ available: true, loading: true });
  const [probeB, setProbeB] = useState<ImageryProbeState>({ available: true, loading: true });
  // Only `trueColor` uses Landsat Collection historical composites.
  // `satellite` should use the high-resolution Esri World Imagery tiles (current), not Landsat.
  const useLandsatHistoricalImagery = activeLayer === 'trueColor';
  const historicalImageryA = useHistoricalImagery(location.lat, location.lng, yearA, activeLayer, cloudCover);
  const historicalImageryB = useHistoricalImagery(location.lat, location.lng, yearB, activeLayer, cloudCover);

  const workerRef = useRef<Worker | null>(null);
  const originalBitmapRef = useRef<ImageBitmap | null>(null);
  const prevProcessedRef = useRef<string | null>(null);

  const minimumLayerYear = getLayerMinimumYear(activeLayer);
  const activeLayerMaxNativeZoom = useLandsatHistoricalImagery
    ? historicalImageryA.maxNativeZoom
    : getLayerMaxNativeZoom(activeLayer);
  const layerSupportNote =
    activeLayer === 'ndvi' || activeLayer === 'urban' || yearA < minimumLayerYear || yearB < minimumLayerYear
      ? getLayerSupportNote(activeLayer)
      : null;

  useEffect(() => {
    if (useLandsatHistoricalImagery) {
      setDateA(resolveGibsDate('trueColor', yearA, cloudCover));
      setProbeA({ available: true, loading: historicalImageryA.loading });
      return;
    }

    let cancelled = false;
    const candidates = getGibsDateCandidates(activeLayer, yearA, cloudCover);
    const orderedCandidates = rotateCandidates(candidates, retrySeedA % candidates.length);
    setDateA(candidates[0]);
    setProbeA({ available: false, loading: true });

    const resolveYearA = async () => {
      for (const candidate of orderedCandidates) {
        const request = getGibsRequest(activeLayer, yearA, {
          cloudCover,
          dateOverride: candidate,
        });
        const isAvailable = await probeGibsImagery(
          request.url,
          location.lat,
          location.lng,
          request.maxNativeZoom
        );

        if (cancelled) {
          return;
        }

        if (isAvailable) {
          setDateA(candidate);
          setProbeA({ available: true, loading: false });
          return;
        }
      }

      if (!cancelled) {
        setDateA(candidates[0]);
        setProbeA({ available: false, loading: false });
      }
    };

    void resolveYearA();
    return () => {
      cancelled = true;
    };
  }, [activeLayer, cloudCover, historicalImageryA.loading, location.lat, location.lng, retrySeedA, useLandsatHistoricalImagery, yearA]);

  useEffect(() => {
    if (useLandsatHistoricalImagery) {
      setDateB(resolveGibsDate('trueColor', yearB, cloudCover));
      setProbeB({ available: true, loading: historicalImageryB.loading });
      return;
    }

    let cancelled = false;
    const candidates = getGibsDateCandidates(activeLayer, yearB, cloudCover);
    const orderedCandidates = rotateCandidates(candidates, retrySeedB % candidates.length);
    setDateB(candidates[0]);
    setProbeB({ available: false, loading: true });

    const resolveYearB = async () => {
      for (const candidate of orderedCandidates) {
        const request = getGibsRequest(activeLayer, yearB, {
          cloudCover,
          dateOverride: candidate,
        });
        const isAvailable = await probeGibsImagery(
          request.url,
          location.lat,
          location.lng,
          request.maxNativeZoom
        );

        if (cancelled) {
          return;
        }

        if (isAvailable) {
          setDateB(candidate);
          setProbeB({ available: true, loading: false });
          return;
        }
      }

      if (!cancelled) {
        setDateB(candidates[0]);
        setProbeB({ available: false, loading: false });
      }
    };

    void resolveYearB();
    return () => {
      cancelled = true;
    };
  }, [activeLayer, cloudCover, historicalImageryB.loading, location.lat, location.lng, retrySeedB, useLandsatHistoricalImagery, yearB]);

  const imageryRequestA = useMemo(
    () => getGibsRequest(activeLayer, yearA, { cloudCover, dateOverride: dateA }),
    [activeLayer, cloudCover, dateA, yearA]
  );
  const imageryRequestB = useMemo(
    () => getGibsRequest(activeLayer, yearB, { cloudCover, dateOverride: dateB }),
    [activeLayer, cloudCover, dateB, yearB]
  );
  const imageUrlA = useLandsatHistoricalImagery ? historicalImageryA.imageUrl : imageryRequestA.url;
  const imageUrlB = useLandsatHistoricalImagery ? historicalImageryB.imageUrl : imageryRequestB.url;

  useEffect(() => {
    console.log('Selected years:', yearA, yearB);
    console.log('LEFT imagery:', imageUrlA);
    console.log('RIGHT imagery:', imageUrlB);
  }, [imageUrlA, imageUrlB, yearA, yearB]);

  const imageryCheckLoading = useLandsatHistoricalImagery
    ? historicalImageryA.loading || historicalImageryB.loading
    : probeA.loading || probeB.loading;
  const imageryAvailable = useLandsatHistoricalImagery
    ? !imageryCheckLoading && !historicalImageryA.error && !historicalImageryB.error
    : probeA.available && probeB.available && !imageryCheckLoading;
  const analysisStatusText = imageryCheckLoading
    ? useLandsatHistoricalImagery
      ? 'Loading Landsat Collection 2 composites for both selected years...'
      : 'Checking imagery availability for both selected years...'
    : historicalImageryA.error || historicalImageryB.error
      ? `Historical imagery unavailable: ${historicalImageryA.error ?? historicalImageryB.error}`
    : imageryAvailable
      ? layerSupportNote
      : 'Analysis is disabled until both selected imagery years load successfully.';

  const handleAnalyze = async () => {
    if (!imageryAvailable) {
      return;
    }

    setIsAnalyzing(true);
    try {
      const data = await analyzeChanges(location.name, yearA, yearB);
      setAnalysisData({
        ...data,
        confidence: data?.confidence ?? 0.89,
        findings: Array.isArray(data?.findings) ? data.findings : [],
        latitude: location.lat,
        longitude: location.lng,
      });

      // Save comparison to dashboard
      saveComparison({
        location: location.name,
        yearA,
        yearB,
        stat: `+${data.urbanGrowth}% Urban`,
        statLabel: 'Urban Change',
        hasReport: true,
        isFavorite: false,
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleLocationChange = (nextLocation: any) => {
    setLocation({
      lat: nextLocation.lat,
      lng: nextLocation.lng,
      name: nextLocation.name,
      bbox: nextLocation.bbox ?? null,
    });
    // reset current bounds when location changes
    setCurrentBounds(nextLocation.bbox ?? null);
  };

  const handleAnalysisResult = (url: string | null) => {
    setHeatmapUrl(url);
  };

  useEffect(() => {
    if (!workerRef.current) {
      try {
        workerRef.current = new Worker(DiffWorkerUrl, { type: 'module' });
        workerRef.current.onmessage = (event) => {
          const message = event.data;
          if (message.type === 'processed') {
            const blob = message.blob as Blob;
            const url = URL.createObjectURL(blob);
            setProcessedOverlay(url);
            setAnalysisStats(message.stats);
          } else if (message.type === 'error') {
            console.error('Diff worker error', message.error);
          }
        };
      } catch (error) {
        console.warn('Worker init failed', error);
      }
    }

    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      setProcessedOverlay(null);
      setAnalysisStats(null);
      originalBitmapRef.current = null;
      if (!heatmapUrl || !workerRef.current) {
        return;
      }

      try {
        const response = await fetch(heatmapUrl);
        const blob = await response.blob();
        const bitmap = await createImageBitmap(blob);
        originalBitmapRef.current = bitmap;

        if (cancelled) {
          return;
        }

        workerRef.current.postMessage(
          { type: 'process-heatmap', imageBitmap: bitmap, threshold },
          [bitmap]
        );
      } catch (error) {
        console.error('Failed to load/process heatmap', error);
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [heatmapUrl, threshold]);

  useEffect(() => {
    if (prevProcessedRef.current && prevProcessedRef.current !== processedOverlay) {
      try {
        URL.revokeObjectURL(prevProcessedRef.current);
      } catch {
        // Ignore revoke failures.
      }
    }

    prevProcessedRef.current = processedOverlay;
    return () => {
      if (prevProcessedRef.current) {
        try {
          URL.revokeObjectURL(prevProcessedRef.current);
        } catch {
          // Ignore revoke failures.
        }
      }
    };
  }, [processedOverlay]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      if (workerRef.current && originalBitmapRef.current) {
        createImageBitmap(originalBitmapRef.current)
          .then((bitmap) => {
            workerRef.current?.postMessage(
              { type: 'process-heatmap', imageBitmap: bitmap, threshold },
              [bitmap]
            );
          })
          .catch(console.error);
      }
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [threshold]);

  return (
    <PageLayout
      showSidebar={true}
      showBottomPanel={!!analysisData}
      sidebarProps={{
        location,
        onLocationChange: handleLocationChange,
        onYearAChange: setYearA,
        onYearBChange: setYearB,
        onLayerChange: setActiveLayer,
        onCloudCoverChange: setCloudCover,
        onOpacityChange: setTileOpacity,
        activeLayer,
        cloudCover,
        opacity: tileOpacity,
        yearA,
        yearB,
        showOverlayControls: mode !== 'timeline',
        overlayVisible,
        overlayOpacity,
        threshold,
        onOverlayVisibleChange: setOverlayVisible,
        onOverlayOpacityChange: setOverlayOpacity,
        onThresholdChange: setThreshold,
        onAnalyze: handleAnalyze,
        isLoading: isAnalyzing,
        analyzeDisabled: isAnalyzing || !imageryAvailable,
        analyzeStatusText: analysisStatusText,
        mode,
        onModeChange: setMode,
        isCollapsed: isSidebarCollapsed,
        onCollapseChange: setIsSidebarCollapsed,
      }}
      bottomPanelProps={{
        isOpen: !!analysisData,
        analysisData,
        yearA,
        yearB,
      }}
    >
      <div className="flex flex-1 min-h-0 flex-col gap-4 p-4 xl:flex-row">
        <section className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="z-[400] mb-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSidebarCollapsed((prev) => !prev)}
              className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-[#d1d5db] hover:bg-white/[0.08] hover:text-white transition-all flex items-center justify-center h-[38px] w-[38px]"
              title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              <Menu size={16} />
            </button>
            <div className="flex w-fit flex-wrap gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-1.5">
              {(['sideBySide', 'swipe', 'timeline'] as const).map((candidateMode) => (
                <button
                  key={candidateMode}
                  type="button"
                  onClick={() => setMode(candidateMode)}
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                    mode === candidateMode
                      ? 'bg-[#22c55e] text-white shadow-lg'
                      : 'text-[#d1d5db] hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {candidateMode === 'sideBySide' && 'Side by Side'}
                  {candidateMode === 'swipe' && 'Swipe'}
                  {candidateMode === 'timeline' && 'Timeline'}
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-0 flex-1 relative flex flex-col">
            <div className="flex-1 min-h-0 relative">
              {/* Floating full-screen compare button (keeps UI minimal) */}
              <div className="absolute top-6 right-6 z-[600]">
                <Button
                  variant="primary"
                  onClick={() => setFullscreenOpen(true)}
                  className="flex items-center gap-2"
                  icon={<Expand size={16} />}
                >
                  Open Fullscreen Compare
                </Button>
              </div>
              {mode === 'sideBySide' && (
                <div className="relative h-full overflow-hidden rounded-2xl border border-white/10">
                  <div className="flex h-full">
                    <div className="relative min-w-0 flex-1 border-r border-white/10">
                      <MapViewer
                        latitude={location.lat}
                        longitude={location.lng}
                        imageryUrl={imageUrlA}
                        imageryOpacity={tileOpacity / 100}
                        imageryMaxNativeZoom={useLandsatHistoricalImagery ? historicalImageryA.maxNativeZoom : imageryRequestA.maxNativeZoom}
                        imageryCacheKey={yearA}
                        bounds={location.bbox}
                        height="h-full"
                        syncId="syncGroup"
                        onMapChange={(_, __, bounds) => setCurrentBounds(bounds ?? null)}
                        overlayUrl={overlayVisible ? processedOverlay ?? heatmapUrl : null}
                        overlayOpacity={overlayOpacity}
                        onPixelData={setPixelData}
                        onPixelLoadingChange={setPixelLoading}
                        clickedPixel={pixelData}
                        onRetry={() => setRetrySeedA((value) => value + 1)}
                      />
                      <div className="year-badge absolute bottom-8 left-3 z-[500] pointer-events-none">{yearA}</div>
                    </div>
                    <div className="relative min-w-0 flex-1">
                      <MapViewer
                        latitude={location.lat}
                        longitude={location.lng}
                        imageryUrl={imageUrlB}
                        imageryOpacity={tileOpacity / 100}
                        imageryMaxNativeZoom={useLandsatHistoricalImagery ? historicalImageryB.maxNativeZoom : imageryRequestB.maxNativeZoom}
                        imageryCacheKey={yearB}
                        bounds={location.bbox}
                        height="h-full"
                        syncId="syncGroup"
                        onMapChange={(_, __, bounds) => setCurrentBounds(bounds ?? null)}
                        overlayUrl={overlayVisible ? processedOverlay ?? heatmapUrl : null}
                        overlayOpacity={overlayOpacity}
                        onPixelData={setPixelData}
                        onPixelLoadingChange={setPixelLoading}
                        clickedPixel={pixelData}
                        onRetry={() => setRetrySeedB((value) => value + 1)}
                      />
                      <div className="year-badge absolute bottom-8 right-3 z-[500] pointer-events-none">{yearB}</div>
                    </div>
                  </div>
                  <div className="pointer-events-none absolute inset-y-0 left-[calc(50%-8px)] z-[450] w-4">
                    <div className="mx-auto h-full w-px bg-white/20" />
                    <div className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-[#22c55e] shadow-[0_0_0_6px_rgba(34,197,94,0.15)]" />
                  </div>
                </div>
              )}

              {mode === 'swipe' && (
                <CompareSlider
                  latitude={location.lat}
                  longitude={location.lng}
                  bounds={location.bbox}
                  yearA={yearA}
                  yearB={yearB}
                  activeLayer={activeLayer}
                  cloudCover={cloudCover}
                  preferHistoricalImagery={useLandsatHistoricalImagery}
                  leftImageryUrl={imageUrlA}
                  rightImageryUrl={imageUrlB}
                  leftImageryMaxNativeZoom={useLandsatHistoricalImagery ? historicalImageryA.maxNativeZoom : imageryRequestA.maxNativeZoom}
                  rightImageryMaxNativeZoom={useLandsatHistoricalImagery ? historicalImageryB.maxNativeZoom : imageryRequestB.maxNativeZoom}
                  imageryOpacity={tileOpacity / 100}
                  imageryMaxNativeZoom={activeLayerMaxNativeZoom}
                  height="h-full"
                  overlayUrl={overlayVisible ? processedOverlay ?? heatmapUrl : null}
                  overlayOpacity={overlayOpacity}
                  onPixelData={setPixelData}
                  onPixelLoadingChange={setPixelLoading}
                  clickedPixel={pixelData}
                  onLeftRetry={() => setRetrySeedA((value) => value + 1)}
                  onRightRetry={() => setRetrySeedB((value) => value + 1)}
                  onBoundsChange={(bbox) => setCurrentBounds(bbox)}
                />
              )}

              {mode === 'timeline' && (
                <TimelinePlayer
                  latitude={location.lat}
                  longitude={location.lng}
                  bounds={location.bbox}
                  activeLayer={activeLayer}
                  cloudCover={cloudCover}
                  imageryOpacity={tileOpacity / 100}
                  imageryMaxNativeZoom={activeLayerMaxNativeZoom}
                  height="h-full"
                  minYear={minimumLayerYear}
                  maxYear={2024}
                  onPixelData={setPixelData}
                  onPixelLoadingChange={setPixelLoading}
                  overlayOpacity={overlayOpacity}
                  overlayUrl={overlayVisible ? processedOverlay ?? heatmapUrl : null}
                  threshold={threshold}
                  onOverlayOpacityChange={setOverlayOpacity}
                  onThresholdChange={setThreshold}
                  clickedPixel={pixelData}
                />
              )}

              {/* Dynamic Floating Map Status Bar */}
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-[401] flex flex-wrap items-center justify-center gap-4 px-5 py-2.5 rounded-full border border-white/10 bg-[#0c101b]/92 backdrop-blur-md text-[11px] text-gray-300 font-mono shadow-2xl select-none min-w-[280px] md:min-w-0">
                <div className="flex items-center gap-1.5">
                  <Compass size={12} className="text-[#10b981]" />
                  <span>{location.lat.toFixed(4)}° N, {location.lng.toFixed(4)}° E</span>
                </div>
                <div className="hidden md:block h-3.5 w-px bg-white/10" />
                <div className="flex items-center gap-1.5">
                  <Maximize2 size={12} className="text-[#10b981]" />
                  <span>Zoom Level: 12</span>
                </div>
                <div className="hidden md:block h-3.5 w-px bg-white/10" />
                <div className="flex items-center gap-1.5">
                  <Layers size={12} className="text-[#10b981]" />
                  <span>Imagery: NASA GIBS</span>
                </div>
                <div className="hidden md:block h-3.5 w-px bg-white/10" />
                <div className="flex items-center gap-1.5">
                  <Ruler size={12} className="text-[#10b981]" />
                  <span>Res: {activeLayer === 'trueColor' ? '10m' : '250m'}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right sidebar removed to maximize map area; only fullscreen control remains */}
      </div>

      <FullscreenCompare
        open={fullscreenOpen}
        onClose={() => setFullscreenOpen(false)}
        latitude={location.lat}
        longitude={location.lng}
        yearA={yearA}
        yearB={yearB}
        activeLayer={activeLayer}
        cloudCover={cloudCover}
        preferHistoricalImagery={useLandsatHistoricalImagery}
        leftImageryUrl={imageUrlA}
        rightImageryUrl={imageUrlB}
        leftImageryMaxNativeZoom={useLandsatHistoricalImagery ? historicalImageryA.maxNativeZoom : imageryRequestA.maxNativeZoom}
        rightImageryMaxNativeZoom={useLandsatHistoricalImagery ? historicalImageryB.maxNativeZoom : imageryRequestB.maxNativeZoom}
        imageryOpacity={tileOpacity / 100}
        imageryMaxNativeZoom={activeLayerMaxNativeZoom}
      />
    </PageLayout>
  );
};
