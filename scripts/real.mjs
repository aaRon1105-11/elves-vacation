// Prepares the photo-like pictures for the realistic version: crops them, shrinks them, and notes where wheels sit. Run: node scripts/real.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
const RAW = 'assets-raw', OUT = 'public/real';
mkdirSync(OUT, { recursive: true });
// Each cut-out: its visible box in the source, the width we ship, and its wheels as [x, y, radius] in source pixels.
const CUTS = {
  coach: { box: [12, 371, 1512, 330], width: 1300, wheels: [[202, 666, 34], [400, 666, 34], [1137, 666, 34], [1337, 666, 34]] },
  'coach-elves-2': { box: [6, 67, 2161, 614], width: 1900, wheels: [[287, 617, 60], [610, 617, 60], [1580, 617, 60], [1885, 617, 60]] },
  engine: { box: [6, 189, 1525, 617], width: 1200, wheels: [[204, 748, 56], [484, 748, 56], [1037, 748, 56], [1316, 748, 56]] },
  bus: { box: [3, 131, 1528, 792], width: 1200, wheels: [[362, 798, 101], [1296, 798, 101]] },
  auto: { box: [7, 5, 1524, 1017], width: 860, wheels: [[195, 909, 110], [1385, 914, 112]] },
  'boat-no-oar': { from: 'boat-open', box: [6, 208, 1525, 663], width: 1100, wheels: [] },
  'boat-hands': { box: [6, 208, 1525, 663], width: 1100, wheels: [] },
  oar: { box: [234, 26, 256, 2128], width: 90, wheels: [] },
  'walk-a': { box: [7, 55, 1522, 924], width: 1000, wheels: [] },
  'walk-pass': { box: [65, 49, 1391, 933], width: 914, wheels: [] },
  dog: { box: [24, 183, 955, 674], width: 320, wheels: [] },
  'dog-pass': { box: [115, 178, 866, 663], width: 290, wheels: [] },
  'wheel-bus': { box: [12, 7, 1224, 1243], width: 220, wheels: [] },
  'wheel-auto': { box: [15, 10, 1221, 1234], width: 180, wheels: [] },
  'wheel-train': { box: [2, 4, 1244, 1250], width: 150, wheels: [] },
  'plane-elves': { box: [13, 17, 2135, 681], width: 1700, wheels: [] },
  'angle-plane-cut': { box: [37, 20, 1490, 963], width: 1300, wheels: [] },
};
const notes = {};
for (const [name, { from, box: [left, top, width, height], width: w, wheels }] of Object.entries(CUTS)) {
  const img = sharp(`${RAW}/${from ?? name}.png`).extract({ left, top, width, height }).resize({ width: w });
  await img.webp({ quality: 82, alphaQuality: 90 }).toFile(`${OUT}/${name}.webp`);
  const pct = (n, of) => Math.round((n / of) * 10000) / 100;
  notes[name] = { ratio: Math.round((width / height) * 10000) / 10000, wheels: wheels.map(([x, y, r]) => ({ x: pct(x - left, width), y: pct(y - top, height), d: pct(r * 2, width) })) };
}
for (const n of ['himalaya', 'plains', 'station', 'ghats', 'town', 'backwater', 'beach']) await sharp(`${RAW}/bg-${n}.png`).webp({ quality: 76 }).toFile(`${OUT}/bg-${n}.webp`);
for (const n of ['angle-train-full']) await sharp(`${RAW}/${n}.png`).webp({ quality: 80 }).toFile(`${OUT}/${n}.webp`);
writeFileSync('src/data/real.json', JSON.stringify(notes, null, 1));
console.log(JSON.stringify(notes));
