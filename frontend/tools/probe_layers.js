// Simple tile availability probe for NASA GIBS and Esri World Imagery
// Usage: node probe_layers.js

const fetch = global.fetch || require('node-fetch');

const LAYERS = {
  trueColor: {
    id: 'MODIS_Terra_CorrectedReflectance_TrueColor',
    format: 'jpg',
    tileMatrixSet: 'GoogleMapsCompatible_Level9',
    maxNativeZoom: 9,
    resolveYear: (year) => Math.max(2000, year),
  },
  ndvi: {
    id: 'MODIS_Terra_NDVI_8Day',
    format: 'png',
    tileMatrixSet: 'GoogleMapsCompatible_Level7',
    maxNativeZoom: 7,
    resolveYear: (year) => Math.max(2000, year),
  },
  urban: {
    id: 'VIIRS_Black_Marble',
    format: 'png',
    tileMatrixSet: 'GoogleMapsCompatible_Level8',
    maxNativeZoom: 8,
    resolveYear: (year) => (year <= 2014 ? 2012 : 2016),
  },
  water: {
    id: 'MODIS_Water_Mask',
    format: 'png',
    tileMatrixSet: 'GoogleMapsCompatible_Level9',
    maxNativeZoom: 9,
    resolveYear: (year) => Math.max(2000, year),
  },
  satellite: {
    id: 'Esri_World_Imagery',
    format: 'jpg',
    tileMatrixSet: 'GoogleMapsCompatible_Level9',
    maxNativeZoom: 19,
    resolveYear: (year) => year,
  },
};

function buildGibsDate(year) {
  const currentYear = new Date().getFullYear();
  if (year === 2000) return '2000-09-01';
  if (year === 2024) return '2024-01-15';
  if (year >= currentYear) return `${year}-01-01`;
  return `${year}-09-01`;
}

function buildTileUrl(layerKey, year, lat, lng, zoom = 9) {
  const cfg = LAYERS[layerKey];
  if (layerKey === 'satellite') {
    return 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/' +
      `${zoom}/{y}/{x}`.replace('{z}', zoom);
  }

  const effectiveYear = cfg.resolveYear(year);
  const date = buildGibsDate(effectiveYear);
  const template = `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${cfg.id}/default/${date}/${cfg.tileMatrixSet}/{z}/{y}/{x}.${cfg.format}`;
  return template.replace('{z}', String(zoom)).replace('{x}', String(tileX(lng, zoom))).replace('{y}', String(tileY(lat, zoom)));
}

function tileX(lng, zoom) {
  const scale = Math.pow(2, zoom);
  return Math.floor(((lng + 180) / 360) * scale);
}

function tileY(lat, zoom) {
  const scale = Math.pow(2, zoom);
  const y =
    ((1 - Math.log(Math.tan((lat * Math.PI) / 180) + 1 / Math.cos((lat * Math.PI) / 180)) / Math.PI) / 2) *
    scale;
  return Math.floor(y);
}

async function probe(url, timeoutMs = 5000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, { method: 'GET', signal: controller.signal });
    clearTimeout(id);
    return resp.ok;
  } catch (err) {
    return false;
  }
}

async function run() {
  const lat = 22.3072;
  const lng = 73.1812;
  const years = [2000, 2024];
  console.log('Probing layers at', lat, lng);

  for (const layerKey of Object.keys(LAYERS)) {
    console.log('\nLayer:', layerKey);
    for (const year of years) {
      const zoom = LAYERS[layerKey].maxNativeZoom || 9;
      const url = buildTileUrl(layerKey, year, lat, lng, Math.min(zoom, 9));
      process.stdout.write(`  Year ${year}: checking ${url} ... `);
      const ok = await probe(url, 5000);
      console.log(ok ? 'available' : 'unavailable');
    }
  }
}

void run();
