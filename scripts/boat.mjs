// The boat without its oar came back with a smeared fill under the roof. The first boat picture lines up with it and has a
// clean cut-out there, so this borrows its transparency. It also lifts out the rower's fists, which go over the moving oar.
// Run: node scripts/boat.mjs, then node scripts/real.mjs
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
// Where the old oar crossed the gap beside the upper fist, a flat brown patch is left. Spread out from its middle and clear it.
const d = b.data, seed = (495 * W + 389) * 4, [r0, g0, b0] = [d[seed], d[seed + 1], d[seed + 2]];
const todo = [[389, 495]], seen = new Set();
while (todo.length) {
  const [x, y] = todo.pop(), i = (y * W + x) * 4;
  if (seen.has(i) || x < 370 || x > 408 || y < 472 || y > 520 || Math.abs(d[i] - r0) + Math.abs(d[i + 1] - g0) + Math.abs(d[i + 2] - b0) > 42) continue;
  seen.add(i);
  todo.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
}
for (const i of seen) d[i + 3] = 0;
console.log('made see-through:', cut, 'pixels, and', seen.size, 'beside the fist');
await sharp(d, { raw: { width: W, height: H, channels: 4 } }).png().toFile('assets-raw/boat-open.png');

// The fists: skin inside two outlines.
const FISTS = [
  [[393, 457], [399, 452], [404, 456], [409, 452], [417, 450], [426, 453], [431, 464], [433, 478], [431, 500], [405, 500], [402, 491], [397, 483], [397, 474], [393, 465]],
  [[268, 606], [284, 604], [297, 601], [310, 604], [320, 613], [326, 626], [324, 633], [319, 640], [311, 647], [304, 653], [296, 650], [288, 645], [268, 642]],
];
const inside = (px, py, poly) => poly.reduce((on, [x, y], i) => { const [u, v] = poly[(i + 1) % poly.length]; return (y > py) !== (v > py) && px < ((u - x) * (py - y)) / (v - y) + x ? !on : on; }, false);
const mask = Buffer.alloc(W * H);
for (let y = 440; y < 660; y++) for (let x = 260; x < 440; x++) {
  const i = (y * W + x) * 4;
  if (d[i + 3] > 200 && d[i] - d[i + 2] > 48 && FISTS.some((f) => inside(x + 0.5, y + 0.5, f))) mask[y * W + x] = 255;
}
const soft = await sharp(mask, { raw: { width: W, height: H, channels: 1 } }).median(5).blur(0.8).toColourspace('b-w').raw().toBuffer();
const hands = Buffer.from(d);
for (let i = 0; i < W * H; i++) hands[i * 4 + 3] = Math.min(d[i * 4 + 3], soft[i]);
await sharp(hands, { raw: { width: W, height: H, channels: 4 } }).png().toFile('assets-raw/boat-hands.png');
