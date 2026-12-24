// Checks a place-data file against PLACES-BRIEF.md.
// Usage: node check-places.mjs <file.json> [more files...]
import { readFileSync } from 'node:fs';

const KINDS = ['sight', 'nature', 'food', 'culture', 'activity', 'market'];
const TIMES = ['early', 'morning', 'midday', 'afternoon', 'evening', 'night'];
const MODES = ['bus', 'auto', 'cab', 'metro', 'ferry', 'train', 'walk'];
const km = (a, b) => {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};
const LANGS = ['pa', 'gu', 'mr', 'kok', 'kn', 'ml', 'ta', 'te', 'or', 'bn', 'ne', 'en', null];
const SCRIPT = {
  pa: /[਀-੿]/, gu: /[઀-૿]/, mr: /[ऀ-ॿ]/, kok: /[ऀ-ॿ]/, kn: /[ಀ-೿]/,
  ml: /[ഀ-ൿ]/, ta: /[஀-௿]/, te: /[ఀ-౿]/, or: /[଀-୿]/, bn: /[ঀ-৿]/,
  ne: /[ऀ-ॿ]/, en: /[A-Za-z]/,
};
const BANNED = /\b(stunning|breathtaking|vibrant|bustling|nestled|hidden gem|must[- ]visit|must[- ]see|iconic|picturesque|serene|mesmeri[sz]ing|tapestry|rich heritage|embark|delve|experience the|soak in|unforgettable|perfect for)\b/i;
const DASH = /\s[–—-]\s|—/;
const EMOJI = /\p{Extended_Pictographic}/u;

const problems = [];
const seen = new Set();
let nulls = 0;
let stopCount = 0;

const deepLink = (url) => {
  try {
    const u = new URL(url);
    return u.protocol.startsWith('http') && (u.pathname.length > 1 || u.search.length > 1);
  } catch {
    return false;
  }
};

function checkText(where, text) {
  if (typeof text !== 'string' || !text.trim()) return problems.push(`${where}: missing text`);
  if (BANNED.test(text)) problems.push(`${where}: banned phrase "${text.match(BANNED)[0]}"`);
  if (DASH.test(text)) problems.push(`${where}: dash used as punctuation`);
  if (EMOJI.test(text)) problems.push(`${where}: emoji`);
}

for (const file of process.argv.slice(2)) {
  let places;
  try {
    places = JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    problems.push(`${file}: not valid JSON (${error.message})`);
    continue;
  }
  if (!Array.isArray(places)) { problems.push(`${file}: must be an array`); continue; }

  for (const p of places) {
    const at = p.id ?? '(no id)';
    if (!/^[a-z][a-z-]+$/.test(p.id ?? '')) problems.push(`${at}: bad id`);
    if (seen.has(p.id)) problems.push(`${at}: duplicate id`);
    seen.add(p.id);
    for (const key of ['name', 'state']) checkText(`${at}.${key}`, p[key]);
    if (!SCRIPT.mr.test(p.hindi ?? '')) problems.push(`${at}.hindi: not in Devanagari`);
    if (!LANGS.includes(p.localLang)) problems.push(`${at}.localLang: unknown "${p.localLang}"`);
    if ((p.local === null) !== (p.localLang === null)) problems.push(`${at}: local and localLang must both be set or both null`);
    if (p.local && p.localLang && !SCRIPT[p.localLang]?.test(p.local)) problems.push(`${at}.local: wrong script for ${p.localLang}`);
    if (!(p.lat > 6 && p.lat < 37.2 && p.lon > 68 && p.lon < 97.5)) problems.push(`${at}: lat/lon outside India`);
    if (!Number.isInteger(p.elevationM)) problems.push(`${at}.elevationM: whole number needed`);

    const r = p.rail ?? {};
    if (!r.station || !/^[A-Z]{2,5}$/.test(r.code ?? '') || !(r.lat > 6) || !(r.lon > 68) || !(r.roadKm >= 0)) problems.push(`${at}.rail: incomplete`);
    const o = p.onward ?? {};
    if (!MODES.includes(o.mode) || !o.to || !(o.km >= 0) || !(o.minutes > 0) || (o.cost !== null && !(o.cost >= 0))) problems.push(`${at}.onward: incomplete`);
    if (!deepLink(o.source)) problems.push(`${at}.onward.source: exact page needed`);
    if (o.note) checkText(`${at}.onward.note`, o.note);
    if (r.lat && km(p, r) > 160) problems.push(`${at}.rail: ${Math.round(km(p, r))} km from the town`);
    const a = p.air ?? {};
    if (!a.airport || !/^[A-Z]{3}$/.test(a.code ?? '') || !(a.roadKm >= 0)) problems.push(`${at}.air: incomplete`);

    checkText(`${at}.season.best`, p.season?.best);
    checkText(`${at}.season.lateDecember`, p.season?.lateDecember);
    if (!deepLink(p.season?.source)) problems.push(`${at}.season.source: exact page needed`);

    for (const part of ['room', 'food', 'local']) {
      const c = p.costs?.[part];
      if (!c) { problems.push(`${at}.costs.${part}: missing`); continue; }
      const v = ['saver', 'comfort', 'treat'].map((k) => c[k]);
      if (v.some((n) => n === undefined || (n !== null && !(Number.isFinite(n) && n > 0)))) problems.push(`${at}.costs.${part}: needs saver, comfort, treat (number or null)`);
      nulls += v.filter((n) => n === null).length;
      const known = v.filter((n) => n !== null);
      if (known.some((n, i) => i && n < known[i - 1])) problems.push(`${at}.costs.${part}: should rise from saver to treat`);
    }
    if (!deepLink(p.costs?.source)) problems.push(`${at}.costs.source: exact page needed`);
    if (!p.costs?.quote) problems.push(`${at}.costs.quote: missing`);

    const stops = p.stops ?? [];
    stopCount += stops.length;
    if (stops.length < 7 || stops.length > 8) problems.push(`${at}: needs 7 or 8 stops, has ${stops.length}`);
    if (stops.filter((s) => s.cost === 0).length < 2) problems.push(`${at}: needs at least two free stops`);
    if (!stops.some((s) => s.kind === 'food')) problems.push(`${at}: needs a food stop`);
    if (!stops.some((s) => ['evening', 'night'].includes(s.time))) problems.push(`${at}: needs an evening stop`);
    for (const s of stops) {
      const w = s.id ?? `${at}/?`;
      if (!s.id?.startsWith(`${p.id}-`)) problems.push(`${w}: id must start with "${p.id}-"`);
      if (seen.has(s.id)) problems.push(`${w}: duplicate id`);
      seen.add(s.id);
      checkText(`${w}.name`, s.name);
      checkText(`${w}.note`, s.note);
      if ((s.note ?? '').length > 110) problems.push(`${w}.note: ${s.note.length} characters, limit 110`);
      if (!KINDS.includes(s.kind)) problems.push(`${w}.kind: "${s.kind}"`);
      if (!(s.lat > 6 && s.lon > 68)) problems.push(`${w}: lat and lon needed`);
      else if (km(p, s) > 120) problems.push(`${w}: ${Math.round(km(p, s))} km from ${p.name}`);
      if (!TIMES.includes(s.time)) problems.push(`${w}.time: "${s.time}"`);
      if (!(s.minutes >= 15 && s.minutes % 15 === 0)) problems.push(`${w}.minutes: "${s.minutes}"`);
      if (s.closed !== null && typeof s.closed !== 'string') problems.push(`${w}.closed: day name or null`);
      if (s.cost !== null && !(Number.isFinite(s.cost) && s.cost >= 0)) problems.push(`${w}.cost: number, 0 or null`);
      if (s.cost === null) nulls++;
      if (s.cost > 0 && !s.quote) problems.push(`${w}.quote: copy the words that state the price`);
      if (!deepLink(s.source)) problems.push(`${w}.source: exact page needed`);
    }
  }
}

console.log(`${seen.size} ids, ${stopCount} stops, ${nulls} null prices`);
if (problems.length) {
  console.log(`${problems.length} problem(s):\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log('OK');
