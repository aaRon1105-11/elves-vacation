// The boat without its oar came back with a smeared fill under the roof. The first boat picture lines up with it and has a
// clean cut-out there, so this borrows its transparency. Run: node scripts/boat.mjs, then node scripts/real.mjs
import sharp from 'sharp';
const read = (f) => sharp(`assets-raw/${f}.png`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const a = await read('boat'), b = await read('boat-no-oar');
const { width: W, height: H } = b.info;
const box = { x0: 120, x1: 1262, y0: 300, y1: 690 };
let cut = 0;
for (let y = box.y0; y < box.y1; y++) for (let x = box.x0; x < box.x1; x++) {
  const i = (y * W + x) * 4 + 3;
  if (a.data[i] < b.data[i]) { b.data[i] = a.data[i]; cut++; }
}
console.log('made see-through:', cut, 'pixels');
await sharp(b.data, { raw: { width: W, height: H, channels: 4 } }).png().toFile('assets-raw/boat-open.png');
