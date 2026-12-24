// Headless screenshots with the Edge already on this PC. Usage: node scripts/shots.mjs <base-url> <name> <width>x<height> <path> [scroll fractions...]
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';

const [base, name, size, path, ...stops] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
mkdirSync('shots', { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width, height } });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(base + path, { waitUntil: 'networkidle' });
for (const [i, stop] of (stops.length ? stops : ['0']).entries()) {
  await page.evaluate((f) => {
    const j = document.querySelector('.journey');
    const span = j ? j.offsetHeight - innerHeight : document.documentElement.scrollHeight - innerHeight;
    scrollTo(0, span * f);
  }, Number(stop));
  await page.waitForTimeout(900);
  await page.screenshot({ path: `shots/${name}-${i}.png` });
}
const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
console.log(`sideways overflow: ${wide}px`, errors.length ? `errors: ${errors.join(' | ')}` : 'no console errors');
await browser.close();
