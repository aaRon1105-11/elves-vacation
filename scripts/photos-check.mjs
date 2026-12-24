// Contact sheets of the finished photos, named, to check that each one shows its stop. Usage: node scripts/photos-check.mjs <outprefix> [per sheet]
import { existsSync, readFileSync } from 'node:fs';
import sharp from 'sharp';
const [prefix, per = '48'] = process.argv.slice(2);
const places = JSON.parse(readFileSync('src/data/places.json', 'utf8'));
const credits = JSON.parse(readFileSync('src/data/photos.json', 'utf8'));
const all = places.flatMap((p) => p.stops.map((s) => ({ ...s, place: p.name })));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
console.log('no photo:', all.filter((s) => !credits[s.id]).map((s) => s.id).join(', '));
const have = all.filter((s) => existsSync(`public/photos/${s.id}.webp`) && credits[s.id]);
const W = 236, H = 157, L = 34, cols = 8;
for (let k = 0; k * per < have.length; k++) {
  const part = have.slice(k * per, (k + 1) * per);
  const layers = [];
  for (const [i, s] of part.entries()) {
    const left = (i % cols) * (W + 6), top = Math.floor(i / cols) * (H + L + 4);
    layers.push({ input: await sharp(`public/photos/${s.id}.webp`).resize(W, H).toBuffer(), left, top });
    const shows = credits[s.id].shows;
    layers.push({ input: Buffer.from(`<svg width="${W}" height="${L}"><rect width="100%" height="100%" fill="#fff"/><text x="3" y="14" font-family="Segoe UI" font-size="13" font-weight="700">${esc(s.name.slice(0, 34))}</text><text x="3" y="29" font-family="Segoe UI" font-size="12" fill="#a22">${esc(s.place + (shows ? ` [${shows}]` : ''))}</text></svg>`), left, top: top + H });
  }
  const rows = Math.ceil(part.length / cols);
  await sharp({ create: { width: cols * (W + 6), height: rows * (H + L + 4), channels: 3, background: '#fff' } }).composite(layers).png().toFile(`${prefix}-${k}.png`);
}
