// Draws the India outline once, small enough to ship. Run: node scripts/map.mjs <geojson>
import { readFileSync, writeFileSync } from 'node:fs';
const g = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const W = 600, LON = 67.5, LAT = 37.6, K = W / (98 - LON), COS = Math.cos((22 * Math.PI) / 180);
const scale = K, H = Math.round(((LAT - 6.3) / COS) * scale);
const xy = ([lon, lat]) => [(lon - LON) * scale, ((LAT - lat) / COS) * scale];
const far = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; const t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
function thin(pts, tol) {
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const todo = [[0, pts.length - 1]];
  while (todo.length) { const [a, b] = todo.pop(); let m = 0, at = 0; for (let i = a + 1; i < b; i++) { const d = far(pts[i], pts[a], pts[b]); if (d > m) { m = d; at = i; } } if (m > tol) { keep[at] = 1; todo.push([a, at], [at, b]); } }
  return pts.filter((_, i) => keep[i]);
}
const area = (r) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
const feats = g.features ?? [{ geometry: g.geometry ?? g, properties: {} }];
console.log(feats.length, 'features', JSON.stringify(feats[0].properties).slice(0, 200));
let d = '', n = 0;
for (const f of feats) { const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const poly of polys) { const r = poly[0].map(xy); if (area(r) < 0.5) continue; const half = r.length >> 1; const s = [...thin(r.slice(0, half + 1), 0.7), ...thin(r.slice(half), 0.7).slice(1)]; if (s.length < 4) continue; n++; d += 'M' + s.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z'; } }
writeFileSync('src/data/india.json', JSON.stringify({ width: W, height: H, lon: LON, lat: LAT, scale, cos: COS, path: d }));
console.log(n, 'shapes', d.length, 'chars', W, H);
