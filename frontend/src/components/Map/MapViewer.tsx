import React, { useEffect, useRef, useState } from 'react';
import {
  ImageOverlay,
  MapContainer,
  Marker,
  ScaleControl,
  TileLayer,
  ZoomControl,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { appendCacheBustParam } from '../../utils/tileUrl';

interface MapViewerProps {
  latitude: number;
  longitude: number;
  zoom?: number;
  height?: string;
  imageryUrl?: string | null;
  imageryOpacity?: number;
  imageryMaxNativeZoom?: number;
  imageryCacheKey?: string | number;
  syncId?: string;
  onMapChange?: (center: { lat: number; lng: number }, zoom: number, bounds?: [number, number, number, number]) => void;
  onPixelData?: (data: PixelData | null) => void;
  onPixelLoadingChange?: (loading: boolean) => void;
  onTileStatusChange?: (status: { loading: boolean; error: boolean }) => void;
  bounds?: [number, number, number, number] | null;
  overlayUrl?: string | null;
  overlayOpacity?: number;
  clickedPixel?: PixelData | null;
  onRetry?: () => void;
}

interface PixelData {
  r: number;
  g: number;
  b: number;
  ndvi: string;
  landCover: string;
  lat: string;
  lng: string;
}

const mapGroups: Record<string, L.Map[]> = {};
let isSyncing = false;

const SyncControl: React.FC<{ syncId: string }> = ({ syncId }) => {
  const map = useMap();

  useEffect(() => {
    if (!mapGroups[syncId]) {
      mapGroups[syncId] = [];
    }

    mapGroups[syncId].push(map);

    const onMove = () => {
      if (isSyncing) {
        return;
      }

      isSyncing = true;
      const center = map.getCenter();
      const zoom = map.getZoom();

      mapGroups[syncId].forEach((candidate) => {
        if (candidate !== map) {
          candidate.setView(center, zoom, { animate: false });
        }
      });

      isSyncing = false;
    };

    map.on('move', onMove);
    map.on('zoom', onMove);

    return () => {
      map.off('move', onMove);
      map.off('zoom', onMove);
      mapGroups[syncId] = mapGroups[syncId].filter((candidate) => candidate !== map);
    };
  }, [map, syncId]);

  return null;
};

const MapEvents: React.FC<{
  onMapChange?: (center: { lat: number; lng: number }, zoom: number, bounds?: [number, number, number, number]) => void;
  imageryUrl?: string | null;
  imageryMaxNativeZoom: number;
  onPixelData?: (data: PixelData | null) => void;
  onPixelLoadingChange?: (loading: boolean) => void;
  onCloudWarningChange?: (warning: boolean) => void;
}> = ({
  onMapChange,
  imageryUrl,
  imageryMaxNativeZoom,
  onPixelData,
  onPixelLoadingChange,
  onCloudWarningChange,
}) => {
  const map = useMap();

  const sampleTile = async (lat: number, lng: number, urlTemplate?: string) => {
    if (!urlTemplate) {
      return null;
    }

    const tileZoom = Math.min(map.getZoom(), imageryMaxNativeZoom);
    const scale = Math.pow(2, tileZoom);
    const tileXFloat = ((lng + 180) / 360) * scale;
    const tileYFloat =
      ((1 -
        Math.log(Math.tan((lat * Math.PI) / 180) + 1 / Math.cos((lat * Math.PI) / 180)) / Math.PI) /
        2) *
      scale;
    const tileX = Math.floor(tileXFloat);
    const tileY = Math.floor(tileYFloat);
    const pixelX = Math.floor((tileXFloat - tileX) * 256);
    const pixelY = Math.floor((tileYFloat - tileY) * 256);
    const tileUrl = urlTemplate
      .replace('{z}', String(tileZoom))
      .replace('{x}', String(tileX))
      .replace('{y}', String(tileY));

    const image = new Image();
    image.crossOrigin = 'anonymous';

    const loadedImage = await new Promise<HTMLImageElement>((resolve, reject) => {
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Tile load failed'));
      image.src = tileUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext('2d');
    if (!context) {
      return null;
    }

    context.drawImage(loadedImage, 0, 0);
    const safeX = Math.max(0, Math.min(255, pixelX));
    const safeY = Math.max(0, Math.min(255, pixelY));
    const [r, g, b] = context.getImageData(safeX, safeY, 1, 1).data;
    const ndvi = ((g - r) / (g + r + 0.001)).toFixed(3);

    let landCover = 'Unknown';
    if (b > r && b > g) {
      landCover = 'Water';
    } else if (g > r && g > b) {
      landCover = 'Vegetation';
    } else if (r > 150 && g > 100 && b > 80) {
      landCover = 'Bare soil / Desert';
    } else if (r > 180 && g > 180 && b > 180) {
      landCover = 'Cloud / Snow';
    } else {
      landCover = 'Urban / Built-up';
    }

    return {
      r,
      g,
      b,
      ndvi,
      landCover,
      lat: lat.toFixed(6),
      lng: lng.toFixed(6),
      isCloud: r > 200 && g > 200 && b > 200,
    } as PixelData & { isCloud: boolean };
  };

  useMapEvents({
    moveend(event) {
      if (!onMapChange) {
        return;
      }

      const currentMap = event.target;
      const center = currentMap.getCenter();
      const bounds = currentMap.getBounds();
      const south = bounds.getSouth();
      const north = bounds.getNorth();
      const west = bounds.getWest();
      const east = bounds.getEast();
      onMapChange({ lat: center.lat, lng: center.lng }, currentMap.getZoom(), [south, north, west, east]);
    },
    async click(event) {
      if (!imageryUrl) {
        onPixelData?.(null);
        return;
      }

      onPixelLoadingChange?.(true);
      try {
        const sample = await sampleTile(event.latlng.lat, event.latlng.lng, imageryUrl);
        if (!sample) {
          onPixelData?.(null);
          return;
        }

        const { isCloud, ...pixelData } = sample;
        onCloudWarningChange?.(isCloud);
        onPixelData?.(pixelData);
      } catch (error) {
        console.error('Pixel sampling failed', error);
        onPixelData?.(null);
      } finally {
        onPixelLoadingChange?.(false);
      }
    },
  });

  return null;
};

const MapFlyTo: React.FC<{ latitude: number; longitude: number; zoom: number }> = ({
  latitude,
  longitude,
  zoom,
}) => {
  const map = useMap();

  useEffect(() => {
    map.flyTo([latitude, longitude], zoom, { animate: true, duration: 1.2 });
  }, [map, latitude, longitude, zoom]);

  return null;
};

const ResizeControl: React.FC = () => {
  const map = useMap();

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });

    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

  return null;
};

const CloudWarningSampler: React.FC<{
  imageryUrl?: string | null;
  imageryMaxNativeZoom: number;
  onCloudWarningChange: (warning: boolean) => void;
}> = ({ imageryUrl, imageryMaxNativeZoom, onCloudWarningChange }) => {
  const map = useMap();

  useEffect(() => {
    let cancelled = false;

    const sampleCenter = async () => {
      if (!imageryUrl) {
        onCloudWarningChange(false);
        return;
      }

      const center = map.getCenter();
      const zoom = Math.min(map.getZoom(), imageryMaxNativeZoom);
      const scale = Math.pow(2, zoom);
      const tileX = Math.floor(((center.lng + 180) / 360) * scale);
      const tileY = Math.floor(
        ((1 -
          Math.log(
            Math.tan((center.lat * Math.PI) / 180) + 1 / Math.cos((center.lat * Math.PI) / 180)
          ) /
            Math.PI) /
          2) *
          scale
      );
      const tileUrl = imageryUrl
        .replace('{z}', String(zoom))
        .replace('{x}', String(tileX))
        .replace('{y}', String(tileY));

      const image = new Image();
      image.crossOrigin = 'anonymous';

      image.onload = () => {
        if (cancelled) {
          return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const context = canvas.getContext('2d');
        if (!context) {
          return;
        }

        context.drawImage(image, 0, 0);
        const [r, g, b] = context.getImageData(128, 128, 1, 1).data;
        onCloudWarningChange(r > 200 && g > 200 && b > 200);
      };

      image.onerror = () => {
        if (!cancelled) {
          onCloudWarningChange(false);
        }
      };

      image.src = tileUrl;
    };

    void sampleCenter();

    return () => {
      cancelled = true;
    };
  }, [imageryMaxNativeZoom, imageryUrl, map, onCloudWarningChange]);

  return null;
};

const ClickedPointMarker: React.FC<{ clickedPixel?: PixelData | null }> = ({ clickedPixel }) => {
  if (!clickedPixel) {
    return null;
  }

  const position: [number, number] = [Number(clickedPixel.lat), Number(clickedPixel.lng)];

  return (
    <Marker
      position={position}
      icon={L.divIcon({
        className: 'clicked-point-marker',
        html: '<div style="width:12px;height:12px;border:2px solid #22c55e;border-radius:9999px;background:rgba(34,197,94,0.35);box-shadow:0 0 0 4px rgba(34,197,94,0.15)"></div>',
        iconSize: [12, 12],
        iconAnchor: [6, 6],
      })}
    />
  );
};

const ImageryLayer: React.FC<{
  url: string;
  opacity: number;
  maxNativeZoom: number;
  retryNonce: number;
  onLoading: () => void;
  onTileLoadStart: (event: L.TileEvent) => void;
  onTileLoad: () => void;
  onTileError: (event: L.TileErrorEvent) => void;
  onLoad: () => void;
}> = ({
  url,
  opacity,
  maxNativeZoom,
  retryNonce,
  onLoading,
  onTileLoadStart,
  onTileLoad,
  onTileError,
  onLoad,
}) => {
  const layerRef = useRef<L.TileLayer | null>(null);

  useEffect(() => {
    layerRef.current?.setOpacity(opacity);
  }, [opacity]);

  return (
    <TileLayer
      ref={layerRef}
      key={`${url}-${retryNonce}`}
      url={url}
      attribution="NASA GIBS"
      opacity={opacity}
      tileSize={256}
      maxZoom={18}
      maxNativeZoom={maxNativeZoom}
      crossOrigin={true}
      errorTileUrl=""
      updateWhenZooming={false}
      updateWhenIdle={true}
      keepBuffer={4}
      eventHandlers={{
        loading: onLoading,
        tileloadstart: onTileLoadStart,
        tileload: onTileLoad,
        tileerror: onTileError,
        load: onLoad,
      }}
    />
  );
};

const FitToBounds: React.FC<{ bounds: [number, number, number, number] }> = ({ bounds }) => {
  const map = useMap();

  useEffect(() => {
    const [south, north, west, east] = bounds;

    try {
      map.fitBounds(
        [
          [south, west],
          [north, east],
        ],
        { animate: true, maxZoom: 13 }
      );
    } catch {
      const latitude = (south + north) / 2;
      const longitude = (west + east) / 2;
      map.setView([latitude, longitude], map.getZoom(), { animate: false });
    }
  }, [map, bounds]);

  return null;
};

export const MapViewer: React.FC<MapViewerProps> = ({
  latitude,
  longitude,
  zoom = 9,
  height = 'h-full',
  imageryUrl,
  imageryOpacity = 1,
  imageryMaxNativeZoom = 9,
  imageryCacheKey,
  syncId,
  onMapChange,
  onPixelData,
  onPixelLoadingChange,
  onTileStatusChange,
  bounds = null,
  overlayUrl = null,
  overlayOpacity = 0.7,
  clickedPixel = null,
  onRetry,
}) => {
  const [tileLoading, setTileLoading] = useState(Boolean(imageryUrl));
  const [tileError, setTileError] = useState(false);
  const [cloudWarning, setCloudWarning] = useState(false);
  const [retryNonce, setRetryNonce] = useState(0);
  const [coords, setCoords] = useState({ lat: latitude, lng: longitude });

  useEffect(() => {
    setCoords({ lat: latitude, lng: longitude });
  }, [latitude, longitude]);
  const tileRequestCount = useRef(0);
  const tileSuccessCount = useRef(0);
  const tileErrorCount = useRef(0);
  const errorEvaluationTimeoutRef = useRef<number | null>(null);
  const resolvedImageryUrl = imageryUrl ? appendCacheBustParam(imageryUrl, imageryCacheKey ?? imageryUrl) : null;

  const clearErrorTimer = () => {
    if (errorEvaluationTimeoutRef.current !== null) {
      window.clearTimeout(errorEvaluationTimeoutRef.current);
      errorEvaluationTimeoutRef.current = null;
    }
  };

  const scheduleErrorEvaluation = () => {
    clearErrorTimer();
    errorEvaluationTimeoutRef.current = window.setTimeout(() => {
      if (tileErrorCount.current > 3 && tileSuccessCount.current === 0) {
        setTileError(true);
        setTileLoading(false);
        onTileStatusChange?.({ loading: false, error: true });
      }
    }, 3000);
  };

  useEffect(() => {
    setTileLoading(Boolean(imageryUrl));
    setTileError(false);
    setCloudWarning(false);
    setRetryNonce(0);
    clearErrorTimer();
    tileRequestCount.current = 0;
    tileSuccessCount.current = 0;
    tileErrorCount.current = 0;
    onTileStatusChange?.({ loading: Boolean(imageryUrl), error: false });

    if (!imageryUrl) {
      onPixelData?.(null);
    }
    return () => clearErrorTimer();
  }, [imageryUrl, onPixelData, onTileStatusChange]);

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={[latitude, longitude]}
        zoom={zoom}
        scrollWheelZoom={true}
        minZoom={1}
        maxZoom={18}
        className={`${height} analysis-map w-full rounded-lg border border-white/10 overflow-hidden`}
        zoomControl={false}
      >
        {bounds && <FitToBounds bounds={bounds} />}
        <ResizeControl />
        <MapFlyTo latitude={latitude} longitude={longitude} zoom={zoom} />
        <MapEvents
          onMapChange={(center, z) => {
            setCoords(center);
            onMapChange?.(center, z);
          }}
          imageryUrl={imageryUrl}
          imageryMaxNativeZoom={imageryMaxNativeZoom}
          onPixelData={onPixelData}
          onPixelLoadingChange={onPixelLoadingChange}
          onCloudWarningChange={setCloudWarning}
        />
        <CloudWarningSampler
          imageryUrl={imageryUrl}
          imageryMaxNativeZoom={imageryMaxNativeZoom}
          onCloudWarningChange={setCloudWarning}
        />
        {syncId && <SyncControl syncId={syncId} />}
        <ClickedPointMarker clickedPixel={clickedPixel} />

        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
          opacity={1}
          crossOrigin="anonymous"
          maxZoom={19}
          maxNativeZoom={19}
          updateWhenZooming={false}
          updateWhenIdle={true}
          keepBuffer={4}
        />

        {resolvedImageryUrl && (
          <ImageryLayer
            key={`${imageryCacheKey ?? imageryUrl}-${retryNonce}`}
            url={resolvedImageryUrl}
            opacity={imageryOpacity}
            maxNativeZoom={imageryMaxNativeZoom}
            retryNonce={retryNonce}
            onLoading={() => {
              setTileLoading(true);
              setTileError(false);
              clearErrorTimer();
              tileRequestCount.current = 0;
              tileSuccessCount.current = 0;
              tileErrorCount.current = 0;
              onTileStatusChange?.({ loading: true, error: false });
            }}
            onTileLoadStart={() => {
              tileRequestCount.current += 1;
            }}
            onTileLoad={() => {
              tileSuccessCount.current += 1;
              clearErrorTimer();
              setTileError(false);
              setTileLoading(false);
              onTileStatusChange?.({ loading: false, error: false });
            }}
            onTileError={(event) => {
              tileErrorCount.current += 1;
              console.error('Tile failed:', event.tile?.src);
              scheduleErrorEvaluation();
            }}
            onLoad={() => {
              setTileLoading(false);
              if (tileSuccessCount.current > 0) {
                clearErrorTimer();
                setTileError(false);
                onTileStatusChange?.({ loading: false, error: false });
                return;
              }

              const totalTiles =
                tileRequestCount.current || tileSuccessCount.current + tileErrorCount.current;
              if (totalTiles > 0) {
                scheduleErrorEvaluation();
              }
            }}
          />
        )}

        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png"
          attribution="&copy; OpenStreetMap contributors &copy; CARTO"
          opacity={1}
          subdomains="abcd"
          crossOrigin="anonymous"
          maxZoom={19}
          maxNativeZoom={19}
          updateWhenZooming={false}
          updateWhenIdle={true}
          keepBuffer={4}
        />

        {overlayUrl && bounds && (
          <ImageOverlay
            url={overlayUrl}
            bounds={[
              [bounds[0], bounds[2]],
              [bounds[1], bounds[3]],
            ]}
            opacity={overlayOpacity}
          />
        )}

        <ZoomControl position="bottomright" />
        <ScaleControl position="bottomleft" />
      </MapContainer>

      {onPixelData && (
        <div className="pointer-events-none absolute inset-0 z-[350]">
          <div className="absolute left-1/2 top-1/2 h-6 w-px -translate-x-1/2 -translate-y-1/2 bg-white/45" />
          <div className="absolute left-1/2 top-1/2 h-px w-6 -translate-x-1/2 -translate-y-1/2 bg-white/45" />
        </div>
      )}

      {tileLoading && (
        <div className="pointer-events-none absolute inset-0 z-[900] flex items-center justify-center bg-black/30 backdrop-blur-[1px]">
          <div className="flex flex-col items-center gap-3">
            <div className="h-10 w-10 rounded-full border-2 border-[#22c55e]/30 border-t-[#22c55e] animate-spin" />
            <span className="text-xs text-white/60">Loading imagery...</span>
          </div>
        </div>
      )}

      {tileError && (
        <div className="pointer-events-auto absolute left-3 right-3 top-3 z-[901] flex items-center justify-between gap-3 rounded-xl border border-amber-400/35 bg-[#111827]/95 px-4 py-3 text-sm text-white shadow-2xl">
          <span>We could not load imagery for this year and layer. Try again or switch to another year.</span>
          <button
            type="button"
            onClick={() => {
              setTileError(false);
              setTileLoading(true);
              setRetryNonce((value) => value + 1);
              clearErrorTimer();
              onTileStatusChange?.({ loading: true, error: false });
              onRetry?.();
            }}
            className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            Retry
          </button>
        </div>
      )}

      {cloudWarning && !tileError && (
        <div className="absolute left-3 right-3 top-3 z-[901] flex items-center justify-between gap-3 rounded-xl border border-amber-400/25 bg-[#1a1f2e]/95 px-4 py-2 text-xs text-amber-200 shadow-lg">
          <span>Lower cloud-cover values search for a clearer tile from the same year.</span>
          <button
            type="button"
            onClick={() => setCloudWarning(false)}
            className="text-amber-200 hover:text-white font-bold text-sm px-1"
          >
            ×
          </button>
        </div>
      )}

      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-[400] 
        rounded-full bg-black/60 backdrop-blur-sm px-3 py-1 text-[11px] text-white/70 font-mono border border-white/10">
        {coords.lat.toFixed(4)}°, {coords.lng.toFixed(4)}°
      </div>
    </div>
  );
};
