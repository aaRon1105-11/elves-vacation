// Walks through the whole site the way a visitor would, on a phone and on a computer, and says what fails.
// Usage: node scripts/walk.mjs <base>   (for example http://127.0.0.1:8795 or https://aaron1105-11.github.io/elves-vacation)
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
const base = process.argv[2].replace(/\/$/, '');
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
let bad = 0;
const ok = (what, pass, more = '') => { if (!pass) bad++; console.log(`${pass ? 'ok  ' : 'FAIL'} ${what}${more ? `: ${more}` : ''}`); };
const errors = [];
const watch = (p) => {
  p.on('console', (m) => m.type() === 'error' && errors.push(`${p.url()} ${m.text()}`));
  p.on('pageerror', (e) => errors.push(`${p.url()} ${e.message}`));
  p.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  return p;
};
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const DESK = { viewport: { width: 1440, height: 900 } };
const audit = async (p, name) => {
  await p.evaluate(axe);
  const r = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] }));
  ok(`${name}: accessibility`, !r.violations.length, r.violations.map((v) => `${v.id} x${v.nodes.length} (${v.nodes.slice(0, 2).map((n) => n.target.join(' ') + ' ' + (n.any[0]?.message ?? '').slice(0, 110)).join(' ; ')})`).join('\n       '));
};
const still = (p, ms = 700) => p.waitForTimeout(ms);
const sideways = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);

for (const [name, opts] of [['phone', PHONE], ['computer', DESK]]) {
  const ctx = await browser.newContext(opts);
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  const p = watch(await ctx.newPage());
  for (const page of ['/', '/real']) {
    await p.goto(base + page, { waitUntil: 'networkidle' });
    await still(p, 1500);
    ok(`${name} ${page}: no sideways scroll`, (await sideways(p)) <= 0);
    await audit(p, `${name} ${page}`);
  }
  // The five ways into the planning page.
  const doors = [['Plan', 'cost'], ['Trips', 'trips'], ['Prices', 'prices'], ...(name === 'phone' ? [['By cost', 'cost'], ['By destination', 'destination']] : [])];
  for (const [label, tab] of doors) {
    await p.goto(`${base}/`, { waitUntil: 'networkidle' });
    await p.locator('header.site').getByRole('link', { name: label, exact: true }).click();
    await p.waitForLoadState('networkidle');
    await still(p);
    const at = await p.evaluate(() => ({ on: document.querySelector('[role=tab][aria-selected=true], .tabs [aria-pressed=true], .tabs [aria-current]')?.textContent?.trim().slice(0, 16), plan: document.getElementById('main')?.dataset.plan, map: !!document.querySelector('.map') && document.querySelector('.map').getBoundingClientRect().height > 100 }));
    ok(`${name}: ${label} opens the planning page`, at.plan === tab && at.map, JSON.stringify(at));
    if (label === 'Plan') await audit(p, `${name} /plan`);
  }
  await audit(p, `${name} /plan ${await p.evaluate(() => location.hash)}`);
  // Plan by destination: pick two places and make the trip.
  await p.goto(`${base}/plan#destination`, { waitUntil: 'networkidle' });
  await still(p);
  const rows = p.locator('.places li button');
  await rows.nth(1).click(); await rows.nth(3).click();
  await p.getByText('Make my plan').first().click();
  await p.waitForSelector('.planner');
  await still(p);
  const total = () => p.evaluate(() => document.querySelector('.led a, .led')?.textContent?.match(/Whole trip (₹[\d,]+)/)?.[1] ?? document.body.innerText.match(/Whole trip (₹[\d,]+)/)?.[1]);
  const t0 = await total();
  ok(`${name}: a trip is made`, !!t0, `${await p.inputValue('.title input')} ${t0}`);
  await audit(p, `${name} trip page`);
  // Add a stop, and the plan and price follow.
  const stops0 = await p.locator('.stops .stop').count();
  await p.fill('.own input[maxlength]', 'Lunch with cousins');
  await p.fill('.own input[inputmode=numeric]', '500');
  await p.getByRole('button', { name: 'Add stop' }).click();
  await still(p, 400);
  const t1 = await total();
  ok(`${name}: own stop is added and priced`, (await p.locator('.stops .stop').count()) === stops0 + 1 && t1 !== t0, `${t0} to ${t1}`);
  await p.getByRole('button', { name: 'Remove Lunch with cousins' }).click();
  await still(p, 300);
  ok(`${name}: removing it brings the price back`, (await total()) === t0);
  // The trip is still there after a reload.
  await p.reload({ waitUntil: 'networkidle' });
  await still(p);
  ok(`${name}: kept after a reload`, (await total()) === t0);
  // Share: the link opens the same trip for someone else.
  if (name === 'computer') {
    await p.getByRole('button', { name: 'Share' }).click();
    await still(p, 500);
    const link = await p.evaluate(() => navigator.clipboard.readText()).catch((e) => String(e));
    const other = await browser.newContext(PHONE);
    const q = watch(await other.newPage());
    await q.goto(link, { waitUntil: 'networkidle' });
    await still(q);
    const seen = await q.evaluate(() => document.body.innerText.match(/Whole trip (₹[\d,]+)/)?.[1]);
    ok('share link opens the same trip on another phone', link.startsWith(base) && seen === t0, `${link.length} characters, ${seen}`);
    await other.close();
    await p.emulateMedia({ media: 'print' });
    await p.pdf({ path: 'shots/ticket.pdf', format: 'A4' });
    ok('print shows only the ticket', await p.evaluate(() => getComputedStyle(document.querySelector('.ticket')).display === 'block' && getComputedStyle(document.querySelector('.planner')).display === 'none'));
    await p.emulateMedia({ media: 'screen' });
  }
  // Each travel button on a computer goes to that ride.
  if (name === 'computer') for (const page of ['/', '/real']) {
    await p.goto(base + page, { waitUntil: 'networkidle' });
    await p.evaluate(() => scrollTo({ top: document.querySelector('.journey').getBoundingClientRect().top + scrollY + 40, behavior: 'instant' }));
    await still(p);
    const wrong = [];
    for (const leg of ['bus', 'auto', 'boat', 'walk', 'train']) {
      await p.click(`[data-leg=${leg}]`);
      await still(p, 3200);
      const now = await p.evaluate(() => document.querySelector('[data-leg][aria-current]')?.dataset.leg);
      if (now !== leg) wrong.push(`${leg} shows ${now}`);
    }
    ok(`computer ${page}: every travel button shows its ride`, !wrong.length, wrong.join(', '));
  }
  // Train or plane on the home page changes the fares below.
  await p.goto(`${base}/`, { waitUntil: 'networkidle' });
  await still(p, 1200);
  if (name === 'phone') {
    await p.getByRole('button', { name: 'Next' }).or(p.locator('[data-next]')).first().click();
    await still(p, 1600);
    ok('phone: arrow moves to the next station', (await p.textContent('[data-now]')) === 'Agra', await p.textContent('[data-now]'));
    await p.locator('[data-by=flight]').click();
    await still(p, 500);
    ok('phone: Plane changes the fare picked below', /Flight/.test(await p.evaluate(() => document.querySelector('.halt.shown [aria-checked=true], .halt.shown .on, .halt.shown input:checked')?.closest('label, li, tr, button')?.textContent ?? document.querySelector('.halt.shown')?.innerHTML.match(/class="[^"]*(?:chosen|picked|on)[^"]*"[^>]*>(?:<[^>]+>)*([^<]+)/)?.[1] ?? '')));
    await p.locator('[data-by=train]').click();
  }
  await ctx.close();
}
// People who ask for less movement.
for (const [name, opts] of [['phone', PHONE], ['computer', DESK]]) {
  const ctx = await browser.newContext({ ...opts, reducedMotion: 'reduce' });
  const p = watch(await ctx.newPage());
  await p.goto(`${base}/`, { waitUntil: 'networkidle' });
  await still(p, 900);
  const a = await p.screenshot(); await still(p, 700); const b = await p.screenshot();
  ok(`${name}: stands still when less movement is asked for`, a.equals(b));
  await ctx.close();
}
// Every link and picture on every page answers.
const ctx = await browser.newContext(DESK);
const p = await ctx.newPage();
const links = new Set();
for (const page of ['/', '/real', '/plan', '/photos', '/trips', '/costs']) {
  await p.goto(base + page, { waitUntil: 'networkidle' });
  for (const u of await p.evaluate(() => [...document.querySelectorAll('a[href], img[src], link[href], script[src]')].map((e) => (e.href || e.src).split('#')[0]))) if (u.startsWith(new URL(base).origin)) links.add(u);
}
const dead = [];
for (const u of links) { const r = await ctx.request.get(u).catch(() => null); if (!r?.ok()) dead.push(`${r?.status()} ${u}`); }
ok(`${links.size} links and pictures on our own pages answer`, !dead.length, dead.slice(0, 6).join(' '));
await browser.close();
ok('no console errors', !errors.length, [...new Set(errors)].slice(0, 6).join('\n       '));
console.log(bad ? `${bad} to fix` : 'all good');
