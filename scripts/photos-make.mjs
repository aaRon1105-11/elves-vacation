// Turns the chosen photos into small web pictures and writes the credits. Usage: node scripts/photos-make.mjs <folder with found.json>
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
const dir = process.argv[2];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const head = { 'User-Agent': 'photo-credit-finder/1.0 (non-commercial, one request at a time)' };
const read = (f, or) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : or);
const first = read(`${dir}/found.json`, {}), second = read(`${dir}/more/found.json`, {});
const picks = read('research/photo-picks.json', {});
const old = read('src/data/photos.json', {});
mkdirSync('public/photos', { recursive: true });
mkdirSync(`${dir}/big`, { recursive: true });
const out = {};
const places = JSON.parse(readFileSync('src/data/places.json', 'utf8'));
for (const id of places.flatMap((p) => p.stops.map((s) => s.id))) {
  const pick = picks[id] ?? {};
  if (pick.skip) continue;
  const list = pick.more ? second[id] : first[id]?.length ? first[id] : second[id];
  const c = list?.[pick.n ?? 0];
  if (!c) continue;
  const file = `public/photos/${id}.webp`;
  if (old[id]?.page !== c.page || old[id]?.at !== (pick.at ?? 'centre') || !existsSync(file)) {
    const url = c.width > 960 ? c.thumb.replace(/\/250px-/, '/960px-') : c.thumb.replace('//thumb.', '//upload.').replace('/thumb/', '/').replace(/\/[^/]+$/, '');
    let ok = false;
    for (let i = 0; i < 4 && !ok; i++) {
      const r = await fetch(url, { headers: head }).catch(() => null);
      if (r?.ok) {
        try {
          await sharp(Buffer.from(await r.arrayBuffer())).rotate().resize(720, 480, { fit: 'cover', position: pick.at ?? 'centre' }).webp({ quality: 74 }).toFile(file);
          ok = true;
        } catch (e) { console.log(id, e.message); break; }
      } else await wait(r?.status === 429 ? 12000 : 2500);
    }
    if (!ok) { console.log('no file for', id, url); continue; }
    await wait(80);
  }
  out[id] = { by: c.author || 'Unknown', licence: c.licence, licenceUrl: c.licenceUrl, page: c.page, at: pick.at ?? 'centre', ...(pick.shows ? { shows: pick.shows } : {}) };
}
writeFileSync('src/data/photos.json', JSON.stringify(out, null, 1));
console.log(Object.keys(out).length, 'photos');
