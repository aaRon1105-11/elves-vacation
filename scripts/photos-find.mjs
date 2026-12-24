// Finds a free, credited photograph for every stop. First the lead picture of its Wikipedia page, then a search on Wikimedia Commons.
// Saves small previews to choose from. Usage: node scripts/photos-find.mjs <folder for previews> [stop id...]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const [out, ...only] = process.argv.slice(2);
mkdirSync(`${out}/small`, { recursive: true });
const places = JSON.parse(readFileSync('src/data/places.json', 'utf8'));
const stops = places.flatMap((p) => p.stops.map((s) => ({ ...s, place: p.name })));
const { pages, ask } = JSON.parse(readFileSync('research/photo-names.json', 'utf8'));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const head = { 'User-Agent': 'photo-credit-finder/1.0 (non-commercial, one request at a time)' };

async function api(host, params) {
  const url = `https://${host}/w/api.php?${new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', ...params })}`;
  for (let i = 0; i < 9; i++) {
    try {
      const r = await fetch(url, { headers: head });
      if (r.ok) { const j = await r.json(); if (!j.error) return j.query ?? {}; }
      await wait(r.status === 429 ? 15000 : 4000);
    } catch { await wait(4000); }
  }
  console.log('gave up on', JSON.stringify(params).slice(0, 90));
  return {};
}
const INFO = { prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '250', iiextmetadatafilter: 'LicenseShortName|LicenseUrl|Artist|ImageDescription' };
const text = (h) => (h ?? '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const free = (l) => /^(cc0|cc[ -]by|public domain|pd\b|no restrictions|attribution)/i.test(l) && !/[ -]n[cd]\b/i.test(l);
function read(p, from) {
  const i = p.imageinfo?.[0];
  if (!i || !/jpeg|png|webp/.test(i.mime) || i.width < 600 || i.height < 400) return [];
  const m = i.extmetadata ?? {}, licence = text(m.LicenseShortName?.value);
  if (!free(licence)) return [];
  return [{ title: p.title, from, thumb: i.thumburl, width: i.width, height: i.height, page: i.descriptionurl, author: text(m.Artist?.value).slice(0, 90), licence, licenceUrl: m.LicenseUrl?.value ?? null, about: text(m.ImageDescription?.value).slice(0, 160) }];
}
const file = `${out}/found.json`;
const found = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
const keep = () => writeFileSync(file, JSON.stringify(found, null, 1));
async function save(id, list) {
  found[id] ??= [];
  for (const c of list) {
    if (found[id].length > 6 || found[id].some((x) => x.title === c.title)) continue;
    try {
      const r = await fetch(c.thumb, { headers: head });
      if (!r.ok) { if (r.status === 429) await wait(20000); continue; }
      writeFileSync(`${out}/small/${id}-${found[id].length}.jpg`, Buffer.from(await r.arrayBuffer()));
      found[id].push(c);
    } catch { /* leave this one out */ }
    await wait(150);
  }
  keep();
}

if (!only.length) {
  const named = stops.filter((s) => pages[s.id] && !found[s.id]?.length);
  for (let i = 0; i < named.length; i += 50) {
    const group = named.slice(i, i + 50);
    const q = await api('en.wikipedia.org', { titles: [...new Set(group.map((s) => pages[s.id]))].join('|'), redirects: '1', prop: 'pageimages', piprop: 'name', pilicense: 'free', pilimit: '50' });
    const moved = new Map([...(q.normalized ?? []), ...(q.redirects ?? [])].map((r) => [r.from, r.to]));
    const last = (t) => { for (let n = 0; n < 4 && moved.has(t); n++) t = moved.get(t); return t; };
    const lead = new Map((q.pages ?? []).filter((p) => p.pageimage).map((p) => [p.title, `File:${p.pageimage.replace(/_/g, ' ')}`]));
    const files = [...new Set(lead.values())];
    if (!files.length) continue;
    const info = await api('commons.wikimedia.org', { titles: files.join('|'), ...INFO });
    const byTitle = new Map((info.pages ?? []).map((p) => [p.title, p]));
    for (const s of group) {
      const t = lead.get(last(pages[s.id]));
      const p = t && byTitle.get(t);
      if (p) await save(s.id, read(p, `Wikipedia: ${last(pages[s.id])}`));
    }
  }
  console.log('from Wikipedia pages:', Object.values(found).filter((l) => l.length).length, 'of', stops.length);
}
for (const s of stops) {
  if (only.length ? !only.includes(s.id) : found[s.id]?.length) continue;
  for (const q of ask[s.id] ?? [`${s.name.replace(/\(.*?\)|,.*$/g, '').trim()} ${s.place}`]) {
    if ((found[s.id]?.length ?? 0) >= 5) break;
    const r = await api('commons.wikimedia.org', { generator: 'search', gsrnamespace: '6', gsrlimit: '9', gsrsearch: `${q} filetype:bitmap`, ...INFO });
    const list = (r.pages ?? []).sort((a, b) => a.index - b.index).flatMap((p) => read(p, q));
    await save(s.id, list.sort((a, b) => Number(b.width >= b.height) - Number(a.width >= a.height)));
    await wait(300);
  }
  console.log(s.id, found[s.id]?.length ?? 0);
}
console.log('done.', stops.filter((s) => !found[s.id]?.length).length, 'with nothing:', stops.filter((s) => !found[s.id]?.length).map((s) => s.id).join(' '));
