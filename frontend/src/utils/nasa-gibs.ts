export type LayerKey = 'trueColor' | 'ndvi' | 'urban' | 'water' | 'satellite';

type TileFormat = 'jpg' | 'png';
type TileMatrixSet =
  | 'GoogleMapsCompatible_Level7'
  | 'GoogleMapsCompatible_Level8'
  | 'GoogleMapsCompatible_Level9';

interface LayerRequestConfig {
  id: string;
  format: TileFormat;
  tileMatrixSet: TileMatrixSet;
  maxNativeZoom: number;
  supportedFromYear: number;
  supportLabel: string;
  resolveYear: (year: number) => number;
  getFallbackDates: (year: number, cloudCover: number) => string[];
}

export interface GibsRequest {
  layerId: string;
  tileMatrixSet: TileMatrixSet;
  format: TileFormat;
  maxNativeZoom: number;
  effectiveYear: number;
  date: string;
  url: string;
}

const loggedTemplates = new Set<string>();

const TRUE_COLOR_FALLBACK_DATES: Record<number, string[]> = {
  2000: ['2000-09-01', '2000-08-01', '2000-07-01'],
  2004: ['2004-10-01', '2004-09-01', '2004-08-01'],
  2010: ['2010-10-01', '2010-09-01', '2010-11-01'],
  2012: ['2012-10-01', '2012-09-01', '2012-08-01'],
  2024: ['2024-01-15', '2024-02-01', '2024-03-01'],
};

const NDVI_MONTHLY_FALLBACK_DATES: Record<number, string[]> = {
  2000: ['2000-09-01', '2000-08-01', '2000-07-01'],
  2004: ['2004-09-01', '2004-10-01', '2004-08-01'],
  2010: ['2010-09-01', '2010-10-01', '2010-11-01'],
  2012: ['2012-09-01', '2012-10-01', '2012-08-01'],
  2024: ['2024-09-01', '2024-10-01', '2024-08-01'],
};

const WATER_MASK_FALLBACK_DATES: Record<number, string[]> = {
  2000: ['2000-09-01', '2000-08-01', '2000-07-01'],
  2004: ['2004-10-01', '2004-09-01', '2004-08-01'],
  2010: ['2010-10-01', '2010-09-01', '2010-11-01'],
  2012: ['2012-10-01', '2012-09-01', '2012-08-01'],
  2024: ['2024-01-15', '2024-02-01', '2024-03-01'],
};

const BASE_YEARS = [
  1984,
  1988,
  1990,
  1993,
  1995,
  1997,
  2000,
  2002,
  2004,
  2006,
  2007,
  2008,
  2010,
  2011,
  2012,
  2013,
  2014,
  2015,
  2016,
  2017,
  2018,
  2019,
  2020,
  2021,
  2022,
  2023,
  2024,
];

const currentYear = new Date().getFullYear();

// Append any missing years between the last base year and the current year
const lastBase = BASE_YEARS[BASE_YEARS.length - 1];
const extraYears: number[] = [];
for (let y = lastBase + 1; y <= currentYear; y++) {
  extraYears.push(y);
}

export const GIBS_YEAR_OPTIONS = [...BASE_YEARS, ...extraYears];

export const DEFAULT_GIBS_LAYER: LayerKey = 'trueColor';

function uniqueDates(dates: string[]) {
  return Array.from(new Set(dates));
}

function buildGibsDate(year: number) {
  const currentYear = new Date().getFullYear();
  if (year === 2000) {
    return '2000-09-01';
  }

  if (year === 2024) {
    return '2024-01-15';
  }

  if (year >= currentYear) {
    return `${year}-01-01`;
  }

  return `${year}-09-01`;
}

function buildGenericFallbacks(year: number, cloudCover: number) {
  if (cloudCover <= 25) {
    return [`${year}-10-01`, `${year}-09-01`, `${year}-11-01`, `${year}-08-01`];
  }

  if (cloudCover <= 60) {
    return [`${year}-09-01`, `${year}-10-01`, `${year}-08-01`, `${year}-11-01`];
  }

  return [`${year}-01-15`, `${year}-02-01`, `${year}-03-01`, `${year}-09-01`];
}

function mergeDateCandidates(
  preferredDate: string,
  yearSpecific: Record<number, string[]>,
  year: number,
  cloudCover: number
) {
  const fallbackDates = yearSpecific[year] ?? buildGenericFallbacks(year, cloudCover);
  return uniqueDates([preferredDate, ...fallbackDates]);
}

function resolveUrbanYear(year: number) {
  return year <= 2014 ? 2012 : 2016;
}

const LAYER_CONFIGS: Record<LayerKey, LayerRequestConfig> = {
  trueColor: {
    id: 'MODIS_Terra_CorrectedReflectance_TrueColor',
    format: 'jpg',
    tileMatrixSet: 'GoogleMapsCompatible_Level9',
    maxNativeZoom: 9,
    supportedFromYear: 2000,
    supportLabel: 'True Color imagery uses Landsat Collection 2 median composites for historical years with a GIBS fallback.',
    resolveYear: (year) => Math.max(2000, year),
    getFallbackDates: (year, cloudCover) =>
      mergeDateCandidates(buildGibsDate(year), TRUE_COLOR_FALLBACK_DATES, year, cloudCover),
  },
  ndvi: {
    id: 'MODIS_Terra_NDVI_8Day',
    format: 'png',
    tileMatrixSet: 'GoogleMapsCompatible_Level7',
    maxNativeZoom: 7,
    supportedFromYear: 2000,
    supportLabel:
      'NDVI uses the published monthly MODIS composite so historical years from 2000 onward return stable tiles.',
    resolveYear: (year) => Math.max(2000, year),
    getFallbackDates: (year, cloudCover) =>
      mergeDateCandidates(buildGibsDate(year), NDVI_MONTHLY_FALLBACK_DATES, year, cloudCover),
  },
  urban: {
    id: 'VIIRS_Black_Marble',
    format: 'png',
    tileMatrixSet: 'GoogleMapsCompatible_Level8',
    maxNativeZoom: 8,
    supportedFromYear: 2012,
    supportLabel:
      'Urban Detection uses NASA Black Marble annual night-light composites. GIBS publishes annual tiles for 2012 and 2016, so later years snap to the nearest available composite.',
    resolveYear: resolveUrbanYear,
    getFallbackDates: (year) => {
      const effectiveYear = resolveUrbanYear(year);
      return effectiveYear === 2012 ? ['2012-01-01'] : ['2016-01-01'];
    },
  },
  water: {
    id: 'MODIS_Water_Mask',
    format: 'png',
    tileMatrixSet: 'GoogleMapsCompatible_Level9',
    maxNativeZoom: 9,
    supportedFromYear: 2000,
    supportLabel: 'Water Mask uses NASA GIBS Level9 tiles with year-specific fallback dates.',
    resolveYear: (year) => Math.max(2000, year),
    getFallbackDates: (year, cloudCover) =>
      mergeDateCandidates(buildGibsDate(year), WATER_MASK_FALLBACK_DATES, year, cloudCover),
  },
  satellite: {
    id: 'Esri_World_Imagery',
    format: 'jpg',
    tileMatrixSet: 'GoogleMapsCompatible_Level9',
    maxNativeZoom: 19,
    supportedFromYear: 1984,
    supportLabel: 'High-Resolution Esri World Imagery (Max zoom level 19 for crystal clear building-level mapping).',
    resolveYear: (year) => year,
    getFallbackDates: () => [],
  },
};

export function normalizeLayerKey(layer: string): LayerKey {
  return (layer in LAYER_CONFIGS ? layer : DEFAULT_GIBS_LAYER) as LayerKey;
}

export function getLayerConfig(layer: string) {
  return LAYER_CONFIGS[normalizeLayerKey(layer)];
}

export function getLayerMinimumYear(layer: string) {
  return getLayerConfig(layer).supportedFromYear;
}

export function getLayerSupportNote(layer: string) {
  return getLayerConfig(layer).supportLabel;
}

export function getLayerMaxNativeZoom(layer: string) {
  return getLayerConfig(layer).maxNativeZoom;
}

export function getEffectiveLayerYear(layer: string, year: number) {
  return getLayerConfig(layer).resolveYear(year);
}

export function getGibsDateCandidates(
  layer: string,
  year: number,
  cloudCover = 50,
  overrideDate?: string
) {
  const config = getLayerConfig(layer);
  const effectiveYear = config.resolveYear(year);
  const dates = config.getFallbackDates(effectiveYear, cloudCover);

  if (overrideDate) {
    return uniqueDates([overrideDate, ...dates]);
  }

  return dates;
}

export function resolveGibsDate(
  layer: LayerKey,
  year: number,
  cloudCover = 50,
  overrideDate?: string
) {
  return getGibsDateCandidates(layer, year, cloudCover, overrideDate)[0];
}

export function getGibsRequest(
  layer: string,
  year: number,
  options?: { cloudCover?: number; dateOverride?: string }
): GibsRequest {
  const normalizedLayer = normalizeLayerKey(layer);
  const config = getLayerConfig(normalizedLayer);
  const effectiveYear = config.resolveYear(year);

  if (normalizedLayer === 'satellite') {
    return {
      layerId: 'Esri_World_Imagery',
      tileMatrixSet: 'GoogleMapsCompatible_Level9',
      format: 'jpg',
      maxNativeZoom: 19,
      effectiveYear,
      date: 'current',
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    };
  }

  const date = resolveGibsDate(
    normalizedLayer,
    effectiveYear,
    options?.cloudCover ?? 50,
    options?.dateOverride
  );

  const url = [
    'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best',
    config.id,
    'default',
    date,
    config.tileMatrixSet,
    `{z}/{y}/{x}.${config.format}`,
  ].join('/');

  if (import.meta.env.DEV && !loggedTemplates.has(url)) {
    loggedTemplates.add(url);
    console.info('GIBS tile URL template:', url);
  }

  return {
    layerId: config.id,
    tileMatrixSet: config.tileMatrixSet,
    format: config.format,
    maxNativeZoom: config.maxNativeZoom,
    effectiveYear,
    date,
    url,
  };
}

export function getNasaGibsUrl(
  layer: string,
  year: number,
  options?: { cloudCover?: number; dateOverride?: string }
) {
  return getGibsRequest(layer, year, options).url;
}

export function buildGibsTileUrl(urlTemplate: string, lat: number, lng: number, zoom = 9) {
  const scale = Math.pow(2, zoom);
  const tileX = Math.floor(((lng + 180) / 360) * scale);
  const tileY = Math.floor(
    ((1 -
      Math.log(
        Math.tan((lat * Math.PI) / 180) + 1 / Math.cos((lat * Math.PI) / 180)
      ) /
        Math.PI) /
      2) *
      scale
  );

  return urlTemplate
    .replace('{z}', String(zoom))
    .replace('{x}', String(tileX))
    .replace('{y}', String(tileY));
}

export async function probeGibsImagery(
  urlTemplate: string,
  lat: number,
  lng: number,
  zoom = 9,
  timeoutMs = 5000
) {
  const url = buildGibsTileUrl(urlTemplate, lat, lng, zoom);

  return new Promise<boolean>((resolve) => {
    const image = new Image();
    let settled = false;

    const finish = (value: boolean) => {
      if (settled) {
        return;
      }

      settled = true;
      window.clearTimeout(timeoutId);
      resolve(value);
    };

    const timeoutId = window.setTimeout(() => {
      image.src = '';
      finish(false);
    }, timeoutMs);

    image.crossOrigin = 'anonymous';
    image.onload = () => finish(true);
    image.onerror = () => finish(false);
    image.src = url;
  });
}
