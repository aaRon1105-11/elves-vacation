// Opens a ready-made trip for a place and takes the day page, long, on a phone or a computer. Usage: node scripts/trip-look.mjs <base> <out.png> <WxH> <halt number> [scrollY...]
import { chromium } from 'playwright-core';
import sharp from 'sharp';
const [base, out, size, halt, ...ys] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number), phone = width < 700;
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: phone, isMobile: phone });
const p = await ctx.newPage(), errors = [];
p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
p.on('pageerror', (e) => errors.push(e.message));
await p.goto(base + '/', { waitUntil: 'networkidle' });
const href = await p.evaluate(async (n) => {
  const s = document.querySelector('.swipe'); s.scrollTo({ left: n * s.clientWidth, behavior: 'instant' });
  document.querySelectorAll('.halt').forEach((h, i) => h.classList.toggle('shown', i === n));
  await new Promise((r) => setTimeout(r, 1500));
  return document.querySelectorAll('.halt')[n].querySelector('a.plate')?.href;
}, Number(halt));
console.log('opens', String(href).slice(0, 90));
await p.goto(href, { waitUntil: 'networkidle' });
await p.waitForTimeout(900);
const shots = [];
for (const y of ys.length ? ys : ['0']) { await p.evaluate((n) => scrollTo({ top: n, behavior: 'instant' }), Number(y)); await p.waitForTimeout(900); shots.push(await p.screenshot()); }
const info = await p.evaluate(() => ({ tall: document.documentElement.scrollHeight, sideways: document.documentElement.scrollWidth - innerWidth, photos: document.querySelectorAll('.window img').length, broken: [...document.querySelectorAll('.window img')].filter((i) => i.complete && !i.naturalWidth).length, url: location.hash.slice(0, 30) }));
console.log(JSON.stringify(info), errors.length ? errors : 'no console errors');
await browser.close();
await sharp({ create: { width: shots.length * (width + 14) - 14, height, channels: 3, background: '#888' } }).composite(shots.map((input, i) => ({ input, left: i * (width + 14), top: 0 }))).png().toFile(out);
