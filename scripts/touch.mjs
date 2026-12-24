// Drags a finger on a phone-sized page and reports what really moved. Usage: node scripts/touch.mjs <base> [path...]
import { chromium } from 'playwright-core';
const [base, ...paths] = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export async function fingers(cdp, x, y, dx, dy, steps = 14) {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i = 1; i <= steps; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + (dx * i) / steps, y: y + (dy * i) / steps }] }); await wait(16); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}
const state = (p) => p.evaluate(() => ({ y: Math.round(scrollY), max: document.documentElement.scrollHeight - innerHeight, x: Math.round(document.querySelector('.swipe, .strip')?.scrollLeft ?? -1), at: document.querySelector('#main')?.dataset.at ?? '', inner: [...document.querySelectorAll('main *')].filter((e) => e.scrollTop > 0).map((e) => `${String(e.className).split(' ')[0]}:${Math.round(e.scrollTop)}`).join(' ') }));
async function drag(p, cdp, label, x, y, dx, dy) {
  const under = await p.evaluate(([a, b]) => { const e = document.elementFromPoint(a, b); return e ? `${e.tagName.toLowerCase()}.${String(e.className?.baseVal ?? e.className).split(' ')[0]}` : 'none'; }, [x, y]);
  const a = await state(p);
  await fingers(cdp, x, y, dx, dy);
  await wait(1100);
  const b = await state(p);
  const stuck = Math.abs(dy) > Math.abs(dx) && b.y === a.y && a.y < a.max;
  console.log(`${stuck ? 'STUCK ' : '      '}${label.padEnd(34)} on ${under.slice(0, 22).padEnd(22)} page ${a.y} -> ${b.y} of ${b.max}, strip ${a.x} -> ${b.x} ${b.at && `at ${b.at}`} ${b.inner && `INNER ${b.inner}`}`);
}
for (const path of paths.length ? paths : ['/', '/plan']) {
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await p.goto(base + path, { waitUntil: 'networkidle' });
  await wait(1200);
  console.log(`== ${path}`);
  for (let i = 1; i <= 6; i++) await drag(p, cdp, `finger up, bottom half, ${i}`, 195, 660, 0, -380);
  await drag(p, cdp, 'finger down, bottom half', 195, 450, 0, 300);
  await drag(p, cdp, 'finger up, on the top strip', 195, 230, 0, -170);
  await p.evaluate(() => scrollTo(0, 0));
  await wait(400);
  if (await p.$('.swipe')) {
    await drag(p, cdp, 'finger left, on the top strip', 320, 200, -260, 0);
    await drag(p, cdp, 'finger up, next station', 195, 660, 0, -380);
    await drag(p, cdp, 'finger up, next station again', 195, 660, 0, -380);
    await drag(p, cdp, 'finger up, on the top strip', 195, 230, 0, -170);
    await drag(p, cdp, 'slanted, on the strip', 320, 220, -200, -110);
    await drag(p, cdp, 'finger up, on that station', 195, 660, 0, -300);
  }
  await p.close();
}
await browser.close();
