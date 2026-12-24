// Takes several screens in one go and joins them side by side. Usage: node scripts/look.mjs <base> <out> <width>x<height> <path[@scrollY]>...
import { chromium } from 'playwright-core';
import sharp from 'sharp';
const [base, out, size, ...paths] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
const phone = width < 700;
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: phone, isMobile: phone, deviceScaleFactor: 1 });
const shots = [], notes = [];
for (const spec of paths) {
  const [path, y = '0', click] = spec.split('@');
  const p = await ctx.newPage();
  const errors = [];
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(base + path, { waitUntil: 'networkidle' });
  if (click) for (const c of click.split('>>>')) { await p.click(c); await p.waitForTimeout(500); }
  if (y.startsWith('s')) await p.evaluate((n) => { const s = document.querySelector('.swipe'); s.scrollTo({ left: n * s.clientWidth, behavior: 'instant' }); }, Number(y.slice(1)));
  else if (y !== '0') await p.evaluate((n) => scrollTo({ top: n, behavior: 'instant' }), Number(y));
  await p.waitForTimeout(1900);
  shots.push(await p.screenshot());
  const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  notes.push(`${spec}: sideways ${over}px${errors.length ? ` ERRORS ${errors.join(' | ').slice(0, 300)}` : ''}`);
  await p.close();
}
await browser.close();
const gap = 14;
await sharp({ create: { width: shots.length * (width + gap) - gap, height, channels: 3, background: '#888' } })
  .composite(shots.map((input, i) => ({ input, left: i * (width + gap), top: 0 }))).png().toFile(out);
console.log(notes.join('\n'));
