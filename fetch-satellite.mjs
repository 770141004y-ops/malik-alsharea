// fetch-satellite.mjs
// يحمّل صور القمر الصناعي الحقيقية عالية الدقة (Zoom 18) لشارع حدة وجولة الرويشان - صنعاء
import fs from 'node:fs';
import path from 'node:path';

const CENTER = { lat: 15.33516, lon: 44.1985 };
const ZOOM = 18;
const RADIUS = 3; // شبكة 7×7 = 49 صورة (~1 كم × 1 كم بدقة فائقة)

const METERS_PER_DEG_LAT = 111320;
const METERS_PER_DEG_LON = 111320 * Math.cos((CENTER.lat * Math.PI) / 180);

function toMeters(lat, lon) {
  return [
    Number(((lon - CENTER.lon) * METERS_PER_DEG_LON).toFixed(2)),
    Number((-(lat - CENTER.lat) * METERS_PER_DEG_LAT).toFixed(2)),
  ];
}

function latLonToTile(lat, lon, z) {
  const n = 2 ** z;
  const x = Math.floor(((lon + 180) / 360) * n);
  const rad = (lat * Math.PI) / 180;
  const y = Math.floor(((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n);
  return { x, y };
}

function tileBounds(tx, ty, z) {
  const n = 2 ** z;
  const west = (tx / n) * 360 - 180;
  const east = ((tx + 1) / n) * 360 - 180;
  const north = (Math.atan(Math.sinh(Math.PI * (1 - (2 * ty) / n))) * 180) / Math.PI;
  const south = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (ty + 1)) / n))) * 180) / Math.PI;
  const [x1, z1] = toMeters(north, west);
  const [x2, z2] = toMeters(south, east);
  return {
    cx: Number(((x1 + x2) / 2).toFixed(2)),
    cz: Number(((z1 + z2) / 2).toFixed(2)),
    w: Number(Math.abs(x2 - x1).toFixed(2)),
    h: Number(Math.abs(z2 - z1).toFixed(2)),
  };
}

async function main() {
  const outDir = path.join(process.cwd(), 'public', 'tiles');
  fs.mkdirSync(outDir, { recursive: true });

  const centerTile = latLonToTile(CENTER.lat, CENTER.lon, ZOOM);
  const tiles = [];
  let done = 0;
  const total = (RADIUS * 2 + 1) ** 2;

  console.log(`جاري تحميل ${total} صورة قمر صناعي حقيقية لشارع حدة وجولة الرويشان...`);

  for (let dy = -RADIUS; dy <= RADIUS; dy++) {
    for (let dx = -RADIUS; dx <= RADIUS; dx++) {
      const tx = centerTile.x + dx;
      const ty = centerTile.y + dy;
      const file = `tile_${tx}_${ty}.jpg`;
      const url = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${ZOOM}/${ty}/${tx}`;

      try {
        const res = await fetch(url, { headers: { 'User-Agent': 'MalikAlSharea/1.0' } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buf = Buffer.from(await res.arrayBuffer());
        fs.writeFileSync(path.join(outDir, file), buf);
        tiles.push({ file: `/tiles/${file}`, ...tileBounds(tx, ty, ZOOM) });
        done++;
        process.stdout.write(`\rتم تحميل ${done}/${total} صورة...`);
      } catch (err) {
        console.warn(`\nتخطي بلاطة (${tx},${ty}): ${err.message}`);
      }
    }
  }

  fs.writeFileSync(path.join(outDir, 'tiles-meta.json'), JSON.stringify({ zoom: ZOOM, tiles }), 'utf8');
  console.log(`\n\nتم بنجاح! حفظنا ${tiles.length} صورة قمر صناعي حقيقية في public/tiles/`);
}

main();