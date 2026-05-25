import { useEffect, useMemo, useState } from 'react';
import { imageryAPI } from '@/api/imagery';
import { getGibsRequest, type LayerKey } from '@/utils/nasa-gibs';

type HistoricalImageryState = {
  imageUrl: string | null;
  maxNativeZoom: number;
  loading: boolean;
  error: string | null;
  source: 'landsat' | 'gibs';
};

export const useHistoricalImagery = (
  latitude: number | null,
  longitude: number | null,
  year: number,
  activeLayer: LayerKey,
  cloudCover: number,
  bboxSizeKm = 10
): HistoricalImageryState => {
  const useLandsat = activeLayer === 'trueColor' || activeLayer === 'satellite';

  const fallbackRequest = useMemo(() => getGibsRequest('trueColor', year, { cloudCover }), [cloudCover, year]);

  const [state, setState] = useState<HistoricalImageryState>(() => ({
    imageUrl: null,
    maxNativeZoom: fallbackRequest.maxNativeZoom,
    loading: false,
    error: null,
    source: 'gibs',
  }));

  useEffect(() => {
    let cancelled = false;

    console.log('Historical imagery hook request:', {
      year,
      activeLayer,
      useLandsat,
      latitude,
      longitude,
      cloudCover,
      bboxSizeKm,
    });

    const start = async () => {
      if (!useLandsat || latitude === null || longitude === null) {
        console.log('Historical imagery hook fallback (GIBS):', { year, activeLayer });
        setState({
          imageUrl: null,
          maxNativeZoom: fallbackRequest.maxNativeZoom,
          loading: false,
          error: null,
          source: 'gibs',
        });
        return;
      }

      setState((current) => ({
        ...current,
        loading: true,
        error: null,
      }));

      try {
        const response = await imageryAPI.fetch(latitude, longitude, year, {
          bboxSizeKm,
          maxCloudCoverPct: Math.min(cloudCover, 10),
        });
        const imageUrl = response.data?.image_url;
        if (!cancelled && imageUrl) {
          console.log('Historical imagery hook response:', {
            year,
            imageUrl,
            source: 'landsat',
          });
          setState({
            imageUrl,
            maxNativeZoom: response.data?.max_native_zoom ?? 18,
            loading: false,
            error: null,
            source: 'landsat',
          });
          return;
        }
        throw new Error('Historical Landsat imagery response did not include an image URL');
      } catch (error) {
        if (!cancelled) {
          const message = error instanceof Error ? error.message : 'Historical Landsat imagery request failed';
          console.log('Historical imagery hook fallback (GIBS):', {
            year,
            activeLayer,
            message,
          });
          setState({
            imageUrl: null,
            maxNativeZoom: fallbackRequest.maxNativeZoom,
            loading: false,
            error: message,
            source: 'gibs',
          });
        }
      }
    };

    void start();

    return () => {
      cancelled = true;
    };
  }, [bboxSizeKm, cloudCover, fallbackRequest.maxNativeZoom, latitude, longitude, year, useLandsat]);

  return state;
};