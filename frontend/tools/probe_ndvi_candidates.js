const fetch = global.fetch || require('node-fetch');

const NDVI_MONTHLY_FALLBACK_DATES = {
  2000: ['2000-09-01', '2000-08-01', '2000-07-01'],
  2004: ['2004-09-01', '2004-10-01', '2004-08-01'],
  2010: ['2010-09-01', '2010-10-01', '2010-11-01'],
  2012: ['2012-09-01', '2012-10-01', '2012-08-01'],
  2024: ['2024-09-01', '2024-10-01', '2024-08-01'],
};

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
  const zoom = 7; // NDVI config uses Level7
  const years = [2000, 2024];

  console.log('Probing NDVI fallback candidates at', lat, lng);

  for (const year of years) {
    const candidates = NDVI_MONTHLY_FALLBACK_DATES[year] ?? [];
    console.log(`\nYear ${year} candidates: ${candidates.join(', ')}`);

    for (const date of candidates) {
      const url = `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_NDVI_8Day/default/${date}/GoogleMapsCompatible_Level7/${zoom}/${tileY(lat, zoom)}/${tileX(lng, zoom)}.png`;
      process.stdout.write(`  Checking ${date} -> `);
      const ok = await probe(url, 5000);
      console.log(ok ? 'available' : 'unavailable');
    }
  }
}

void run();
