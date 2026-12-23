import fs from 'node:fs';

const CENTER = { lat: 15.33516, lon: 44.1985 };
const BBOX = { s: 15.3315, w: 44.1948, n: 15.3388, e: 44.2022 };
const HEADERS = {
  'User-Agent': 'MalikAlShareaGame/1.0 (https://localhost)',
  'Accept': 'application/json',
};

const ML = 111320;
const MN = 111320 * Math.cos((CENTER.lat * Math.PI) / 180);
const toXY = (lat, lon) => [
  +((lon - CENTER.lon) * MN).toFixed(2),
  +(-(lat - CENTER.lat) * ML).toFixed(2),
];

const WIDTHS = {
  trunk: 16, primary: 14, secondary: 11, tertiary: 9,
  residential: 6.5, unclassified: 6, service: 4.5,
  living_street: 5, pedestrian: 4, footway: 2.2,
};

async function fetchOSM() {
  const osmUrl = `https://api.openstreetmap.org/api/0.6/map.json?bbox=${BBOX.w},${BBOX.s},${BBOX.e},${BBOX.n}`;
  try {
    console.log('Fetching directly from OpenStreetMap API...');
    const res = await fetch(osmUrl, { headers: HEADERS });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } catch (e) {
    console.log('OSM direct failed, trying Overpass...', e.message);
  }

  const query = `[out:json][timeout:45];(way["highway"](${BBOX.s},${BBOX.w},${BBOX.n},${BBOX.e});way["building"](${BBOX.s},${BBOX.w},${BBOX.n},${BBOX.e});node["name"]["shop"](${BBOX.s},${BBOX.w},${BBOX.n},${BBOX.e});node["name"]["amenity"](${BBOX.s},${BBOX.w},${BBOX.n},${BBOX.e}););out body;>;out skel qt;`;
  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { ...HEADERS, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'data=' + encodeURIComponent(query),
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return await res.json();
}

const raw = await fetchOSM();
const nodes = new Map();
for (const el of raw.elements) if (el.type === 'node') nodes.set(el.id, el);

const roads = [], buildings = [], shops = [], seen = new Set();

for (const el of raw.elements) {
  if (el.type === 'way' && el.tags && el.nodes?.length >= 2) {
    const pts = el.nodes.map((id) => nodes.get(id)).filter(Boolean).map((n) => toXY(n.lat, n.lon));
    if (pts.length < 2) continue;

    if (el.tags.highway) {
      if (['steps', 'path', 'track', 'cycleway'].includes(el.tags.highway)) continue;
      roads.push({
        id: el.id,
        name: el.tags['name:ar'] || el.tags.name || '',
        type: el.tags.highway,
        width: WIDTHS[el.tags.highway] || 6,
        points: pts,
      });
    } else if (el.tags.building && pts.length >= 3) {
      const levels = +el.tags['building:levels'] || 0;
      const height = +el.tags.height || (levels ? levels * 3.4 : 0);
      const name = el.tags['name:ar'] || el.tags.name || '';
      const category = el.tags.shop || el.tags.amenity || el.tags.building || 'shop';
      buildings.push({ id: el.id, name, category, height: height ? +height.toFixed(1) : null, points: pts });

      if (name && (el.tags.shop || el.tags.amenity)) {
        const cx = +(pts.reduce((s, p) => s + p[0], 0) / pts.length).toFixed(2);
        const cz = +(pts.reduce((s, p) => s + p[1], 0) / pts.length).toFixed(2);
        const key = `${name}_${Math.round(cx / 10)}_${Math.round(cz / 10)}`;
        if (!seen.has(key)) { seen.add(key); shops.push({ id: el.id, name, category, x: cx, z: cz }); }
      }
    }
  } else if (el.type === 'node' && el.tags && (el.tags.shop || el.tags.amenity)) {
    const name = el.tags['name:ar'] || el.tags.name || '';
    if (!name) continue;
    const [x, z] = toXY(el.lat, el.lon);
    const key = `${name}_${Math.round(x / 10)}_${Math.round(z / 10)}`;
    if (!seen.has(key)) {
      seen.add(key);
      shops.push({ id: el.id, name, category: el.tags.shop || el.tags.amenity, x, z });
    }
  }
}

fs.mkdirSync('public', { recursive: true });
fs.writeFileSync('public/map-data.json', JSON.stringify({
  meta: { area: 'شارع حدة - جولة الرويشان، صنعاء', center: CENTER, bbox: BBOX },
  roads, buildings, shops,
}), 'utf8');

console.log('SUCCESS! Roads:', roads.length, '| Buildings:', buildings.length, '| Named Shops:', shops.length);
shops.slice(0, 10).forEach((s, i) => console.log(` ${i + 1}. ${s.name} (${s.category})`));