import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getNasaGibsUrl, type LayerKey } from '../../utils/nasa-gibs';
import { appendCacheBustParam } from '../../utils/tileUrl';

interface CompareSliderProps {
  latitude: number;
  longitude: number;
  bounds?: [number, number, number, number] | null;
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
  height?: string;
  overlayUrl?: string | null;
  overlayOpacity?: number;
  onPixelData?: (data: any | null) => void;
  onPixelLoadingChange?: (loading: boolean) => void;
  clickedPixel?: any | null;
  onLeftTileStatusChange?: (status: { loading: boolean; error: boolean }) => void;
  onRightTileStatusChange?: (status: { loading: boolean; error: boolean }) => void;
  onLeftRetry?: () => void;
  onRightRetry?: () => void;
  onBoundsChange?: (bbox: [number, number, number, number]) => void;
}

export const CompareSlider: React.FC<CompareSliderProps> = ({
  latitude,
  longitude,
  bounds = null,
  yearA,
  yearB,
  activeLayer,
  cloudCover,
  preferHistoricalImagery = false,
  leftImageryUrl,
  rightImageryUrl,
  leftImageryMaxNativeZoom,
  rightImageryMaxNativeZoom,
  imageryOpacity = 1,
  imageryMaxNativeZoom = 9,
  height = 'h-full',
  onBoundsChange,
  overlayUrl = null,
  overlayOpacity = 0.7,
}) => {
  const [dividerPos, setDividerPos] = useState(50);
  const [dragging, setDragging] = useState(false);
  
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  
  const mapRef = useRef<L.Map | null>(null);
  const leftLayerRef = useRef<L.TileLayer | null>(null);
  const rightLayerRef = useRef<L.TileLayer | null>(null);
  const rightPaneRef = useRef<HTMLElement | null>(null);
  const dividerPosRef = useRef(50);

  const leftUrl = preferHistoricalImagery ? leftImageryUrl ?? null : leftImageryUrl ?? getNasaGibsUrl(activeLayer, yearA, { cloudCover });
  const rightUrl = preferHistoricalImagery ? rightImageryUrl ?? null : rightImageryUrl ?? getNasaGibsUrl(activeLayer, yearB, { cloudCover });
  const leftMaxNativeZoom = leftImageryMaxNativeZoom ?? imageryMaxNativeZoom;
  const rightMaxNativeZoom = rightImageryMaxNativeZoom ?? imageryMaxNativeZoom;
  const [overlayLayer, setOverlayLayer] = useState<L.ImageOverlay | null>(null);
  const resolvedLeftUrl = leftUrl ? appendCacheBustParam(leftUrl, yearA) : null;
  const resolvedRightUrl = rightUrl ? appendCacheBustParam(rightUrl, yearB) : null;

  // Update position ref on dividerPos change
  useEffect(() => {
    dividerPosRef.current = dividerPos;
    applyClip(dividerPos);
  }, [dividerPos]);

  const applyClip = (pos: number) => {
    if (!containerRef.current || !rightPaneRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const px = (pos / 100) * rect.width;
    rightPaneRef.current.style.clip = `rect(0px, ${rect.width}px, ${rect.height}px, ${px}px)`;
  };

  // Map Initialization (recreate when location or imagery URLs change)
  useEffect(() => {
    if (!mapElRef.current) return;

    const center: [number, number] = [latitude, longitude];
    const zoom = 9;

    const map = L.map(mapElRef.current, {
      center,
      zoom,
      zoomControl: false,
    });
    mapRef.current = map;

    // Standard Zoom Control at bottom right
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // OSM base layer with labels on top of the NASA imagery
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      opacity: 1,
      maxZoom: 19,
      maxNativeZoom: 19,
      subdomains: 'abc',
      crossOrigin: 'anonymous',
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // Left pane — Year A
    const leftPane = map.createPane('left');
    leftPane.style.zIndex = '200';
    
    if (resolvedLeftUrl) {
      const leftLayer = L.tileLayer(resolvedLeftUrl, {
        pane: 'left',
        opacity: imageryOpacity,
        maxZoom: 18,
        maxNativeZoom: leftMaxNativeZoom,
        updateWhenZooming: false,
        updateWhenIdle: true,
        keepBuffer: 4,
      }).addTo(map);
      leftLayerRef.current = leftLayer;
    }

    // Right pane — Year B (will be clipped)
    const rightPane = map.createPane('right');
    rightPane.style.zIndex = '201';
    rightPaneRef.current = rightPane;

    if (resolvedRightUrl) {
      const rightLayer = L.tileLayer(resolvedRightUrl, {
        pane: 'right',
        opacity: imageryOpacity,
        maxZoom: 18,
        maxNativeZoom: rightMaxNativeZoom,
        updateWhenZooming: false,
        updateWhenIdle: true,
        keepBuffer: 4,
      }).addTo(map);
      rightLayerRef.current = rightLayer;
    }

    const labelPane = map.createPane('labels');
    labelPane.style.zIndex = '650';

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png', {
      pane: 'labels',
      opacity: 1,
      subdomains: 'abcd',
      maxZoom: 19,
      maxNativeZoom: 19,
      crossOrigin: 'anonymous',
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
    }).addTo(map);

    // Fit to bounds if present
    if (bounds) {
      const [south, north, west, east] = bounds;
      try {
        map.fitBounds([
          [south, west],
          [north, east]
        ], { animate: false, maxZoom: 13 });
      } catch {
        map.setView(center, zoom, { animate: false });
      }
    }

    const handleClip = () => applyClip(dividerPosRef.current);
    map.on('move zoom resize', handleClip);

    const reportBounds = () => {
      try {
        const b = map.getBounds();
        const south = b.getSouth();
        const north = b.getNorth();
        const west = b.getWest();
        const east = b.getEast();
        if (typeof onBoundsChange === 'function') {
          onBoundsChange([south, north, west, east]);
        }
      } catch {
        // ignore
      }
    };

    map.on('moveend zoomend', reportBounds);
    
    // Initial clip delayed slightly to ensure bounds and layout are settled
    const timer = setTimeout(() => {
      handleClip();
    }, 100);

    return () => {
      clearTimeout(timer);
      map.off('move zoom resize', handleClip);
      map.off('moveend zoomend', reportBounds);
      // remove overlay if exists
      if (overlayLayer) {
        try { overlayLayer.remove(); } catch {};
        setOverlayLayer(null);
      }
      try { map.remove(); } catch {}
      mapRef.current = null;
    };
  }, [latitude, longitude, bounds, resolvedLeftUrl, resolvedRightUrl]);

  // Reactively update tile URLs when year/layer/cloudCover changes
  useEffect(() => {
    if (leftLayerRef.current && resolvedLeftUrl) {
      leftLayerRef.current.setUrl(resolvedLeftUrl);
      leftLayerRef.current.setZIndex(0);
    } else if (!leftLayerRef.current && resolvedLeftUrl && mapRef.current) {
      leftLayerRef.current = L.tileLayer(resolvedLeftUrl, {
        pane: 'left',
        opacity: imageryOpacity,
        maxZoom: 18,
        maxNativeZoom: leftMaxNativeZoom,
        updateWhenZooming: false,
        updateWhenIdle: true,
        keepBuffer: 4,
      }).addTo(mapRef.current);
    } else if (leftLayerRef.current && !resolvedLeftUrl) {
      leftLayerRef.current.remove();
      leftLayerRef.current = null;
    }
    if (rightLayerRef.current && resolvedRightUrl) {
      rightLayerRef.current.setUrl(resolvedRightUrl);
      rightLayerRef.current.setZIndex(0);
    } else if (!rightLayerRef.current && resolvedRightUrl && mapRef.current) {
      rightLayerRef.current = L.tileLayer(resolvedRightUrl, {
        pane: 'right',
        opacity: imageryOpacity,
        maxZoom: 18,
        maxNativeZoom: rightMaxNativeZoom,
        updateWhenZooming: false,
        updateWhenIdle: true,
        keepBuffer: 4,
      }).addTo(mapRef.current);
    } else if (rightLayerRef.current && !resolvedRightUrl) {
      rightLayerRef.current.remove();
      rightLayerRef.current = null;
    }
  }, [imageryOpacity, leftMaxNativeZoom, resolvedLeftUrl, resolvedRightUrl, rightMaxNativeZoom]);

  // Overlay handling
  useEffect(() => {
    if (!mapRef.current) return;
    if (!overlayUrl || !bounds) {
      if (overlayLayer) {
        try { overlayLayer.remove(); } catch {}
        setOverlayLayer(null);
      }
      return;
    }

    const [south, north, west, east] = bounds;
    try {
      const img = L.imageOverlay(overlayUrl, [[south, west], [north, east]], { opacity: overlayOpacity ?? 0.7 }).addTo(mapRef.current);
      setOverlayLayer(img);
    } catch (e) {
      console.error('Failed to add overlay', e);
    }

    return () => {
      if (overlayLayer) {
        try { overlayLayer.remove(); } catch {}
        setOverlayLayer(null);
      }
    };
  }, [overlayUrl, bounds, overlayOpacity]);

  // Update map center on location change (flyTo, don't rebuild map)
  useEffect(() => {
    if (mapRef.current) {
      if (bounds) {
        const [south, north, west, east] = bounds;
        try {
          mapRef.current.fitBounds([
            [south, west],
            [north, east]
          ], { animate: true });
        } catch {
          mapRef.current.flyTo([latitude, longitude], mapRef.current.getZoom(), { animate: true });
        }
      } else {
        mapRef.current.flyTo([latitude, longitude], mapRef.current.getZoom(), { animate: true });
      }
    }
  }, [latitude, longitude, bounds]);

  // Event handlers for dragging divider
  useEffect(() => {
    const clamp = (value: number) => Math.max(5, Math.min(95, value));

    const handleMove = (event: MouseEvent | TouchEvent) => {
      if (!dragging || !containerRef.current) {
        return;
      }

      const rect = containerRef.current.getBoundingClientRect();
      const clientX = 'touches' in event ? event.touches[0]?.clientX : event.clientX;
      if (clientX === undefined) {
        return;
      }

      const next = ((clientX - rect.left) / rect.width) * 100;
      setDividerPos(clamp(next));
    };

    const stopDragging = () => setDragging(false);

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('touchmove', handleMove, { passive: false });
    window.addEventListener('mouseup', stopDragging);
    window.addEventListener('touchend', stopDragging);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('mouseup', stopDragging);
      window.removeEventListener('touchend', stopDragging);
    };
  }, [dragging]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        setDividerPos((value) => Math.max(5, value - 5));
      }

      if (event.key === 'ArrowRight') {
        setDividerPos((value) => Math.min(95, value + 5));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div ref={containerRef} className={`${height} relative w-full overflow-hidden rounded-2xl border border-white/10`}>
      <div ref={mapElRef} className="h-full w-full" />

      <div className="year-badge absolute bottom-8 left-3 z-[500] pointer-events-none">{yearA}</div>
      <div className="year-badge absolute bottom-8 right-3 z-[500] pointer-events-none">{yearB}</div>

      <div
        className="absolute inset-y-0 z-[1002]"
        style={{ left: `calc(${dividerPos}% - 8px)`, width: 16 }}
      >
        <div className="h-full w-[3px] bg-white/90 shadow-[0_0_0_1px_rgba(0,0,0,0.35)] mx-auto" />
        <button
          type="button"
          onMouseDown={() => setDragging(true)}
          onTouchStart={() => setDragging(true)}
          className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border border-white/25 bg-white text-black shadow-lg"
          aria-label="Drag swipe divider"
        >
          <span className="text-[11px] font-bold tracking-[0.2em]">|||</span>
        </button>
      </div>
    </div>
  );
};

export const CompareSliderMemo = React.memo(CompareSlider);
