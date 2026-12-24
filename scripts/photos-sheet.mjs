// Contact sheets of the found photos, to choose from. Usage: node scripts/photos-sheet.mjs <folder> <how many of each> <out prefix> [stop id...]
import { existsSync, readFileSync } from 'node:fs';
import sharp from 'sharp';
const [dir, each, out, ...only] = process.argv.slice(2);
const n = Number(each), W = 200, H = 133, T = 30;
const found = JSON.parse(readFileSync(`${dir}/found.json`, 'utf8'));
const places = JSON.parse(readFileSync('src/data/places.json', 'utf8'));
const cells = places.flatMap((p) => p.stops).filter((s) => !only.length || only.includes(s.id)).flatMap((s) => Array.from({ length: Math.min(n, Math.max(1, found[s.id]?.length ?? 0)) }, (_, i) => ({ id: s.id, i })));
const cols = 9, rows = 11, per = cols * rows;
for (let k = 0; k * per < cells.length; k++) {
  const part = cells.slice(k * per, (k + 1) * per);
  const layers = [];
  for (const [i, c] of part.entries()) {
    const left = (i % cols) * (W + 6), top = Math.floor(i / cols) * (H + T);
    const f = `${dir}/small/${c.id}-${c.i}.jpg`;
    if (existsSync(f)) layers.push({ input: await sharp(f).resize(W, H, { fit: 'cover' }).toBuffer(), left, top: top + T });
    layers.push({ input: Buffer.from(`<svg width="${W}" height="${T}"><text x="2" y="21" font-family="Arial" font-size="15" font-weight="bold" fill="${existsSync(f) ? '#fff' : '#ff6'}">${c.id.slice(0, 26)} ${n > 1 ? c.i : ''}</text></svg>`), left, top });
  }
  await sharp({ create: { width: cols * (W + 6), height: Math.ceil(part.length / cols) * (H + T), channels: 3, background: '#222' } }).composite(layers).jpeg({ quality: 82 }).toFile(`${out}-${k}.jpg`);
  console.log(`${out}-${k}.jpg`, part.length);
}
console.log('missing:', cells.filter((c) => !existsSync(`${dir}/small/${c.id}-${c.i}.jpg`)).map((c) => c.id).join(' '));
