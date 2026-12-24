// Joins the researched places into the one file the site reads. Run: node scripts/data.mjs
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const read = (f) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : []);
const drop = (k, v) => (k === 'quote' || k === 'quotes' ? undefined : v);
const all = ['a', 'b', 'c', 'd'].flatMap((x) => read(`research/places-${x}.json`));
const seen = new Set();
const places = all.filter((p) => !seen.has(p.id) && seen.add(p.id) && p.stops.length >= 5);
// Food for one person for a day. Low cost: two simple meals. Middle: a simple meal and a restaurant one. Comfortable: a simple breakfast and two restaurant meals.
const meals = JSON.parse(readFileSync('research/meals.json', 'utf8'));
const rooms = JSON.parse(readFileSync('research/rooms.json', 'utf8'));
for (const p of places) {
  const m = meals[p.id];
  p.costs.food = m ? { saver: m.simple * 2, comfort: Math.round(m.simple + m.two / 2), treat: m.simple + m.two } : { saver: null, comfort: null, treat: null };
  p.costs.foodCity = m?.city ?? null;
  if (rooms[p.id]) p.costs.room = rooms[p.id];
}
mkdirSync('src/data', { recursive: true });
writeFileSync('src/data/places.json', JSON.stringify(places, drop, 1));
console.log(places.length, 'places,', places.reduce((n, p) => n + p.stops.length, 0), 'stops:', places.map((p) => p.id).join(' '));

// Rates. Train fares come from real trains; a few odd ones pull the line about, so each class is smoothed to only ever rise with distance.
const t = JSON.parse(readFileSync('research/transport.json', 'utf8'));
const rows = [{ km: 262, sleeper: 195, ac3: 520, ac2: null }, ...t.trains].filter((r) => r.ac2 === null || r.ac3 < r.ac2).sort((a, b) => a.km - b.km);
function rising(cls) {
  const pools = [];
  for (const r of rows.filter((x) => x[cls] !== null)) {
    pools.push({ km: r.km, sum: r[cls], n: 1 });
    while (pools.length > 1 && pools.at(-2).sum / pools.at(-2).n >= pools.at(-1).sum / pools.at(-1).n) {
      const b = pools.pop(), a = pools.pop();
      pools.push({ km: (a.km * a.n + b.km * b.n) / (a.n + b.n), sum: a.sum + b.sum, n: a.n + b.n });
    }
  }
  return pools.map((p) => [Math.round(p.km), Math.round(p.sum / p.n)]);
}
const mean = (n) => n.reduce((a, b) => a + b, 0) / n.length;
const round = (n, to = 10) => Math.round(n * to) / to;
const rates = {
  trains: { sleeper: rising('sleeper'), ac3: rising('ac3'), ac2: rising('ac2') },
  flightPerKm: t.flights[1].yieldPerKm,
  busPerKm: 1.6,
  acBusPerKm: 2.6,
  cabPerKm: 14,
  auto: { minimum: Math.round(mean(t.auto.map((a) => a.minimumFare))), includesKm: 1.5, perKm: round(mean(t.auto.map((a) => a.perKm))) },
  cityBus: 15,
};
writeFileSync('src/data/rates.json', JSON.stringify(rates, null, 1));
console.log(JSON.stringify(rates));