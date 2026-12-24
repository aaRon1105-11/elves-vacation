// The journey from the Himalaya to the last beach. One number, `p`, runs from 0 to 6, and everything is placed from it.
// On a computer the page scroll sets it. On a phone it is set by swiping the strip at the top.
import { keepBasics, savedBasics } from './show';
import { makeSnow } from './snow';

export type SceneName = 'himalaya' | 'plains' | 'station' | 'ghats' | 'town' | 'backwater' | 'beach';
export const SCENES: SceneName[] = ['himalaya', 'plains', 'station', 'ghats', 'town', 'backwater', 'beach'];

/** Distance between two scenes, in stage units (the stage is 900 units tall). */
export const STEP = 1150;
export const PHONE = '(max-width: 760px)';

/** When each way of travelling starts and ends, in `p`. Walking fills the gaps. */
export const LEGS = {
  train: [0, 2],
  bus: [2.74, 3.9],
  auto: [4.25, 4.52],
  boat: [4.87, 5.6],
} as const;
export type Vehicle = keyof typeof LEGS;
export type Mode = Vehicle | 'walk';

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Slows down near each scene, the way a train slows for a halt. */
export function ease(raw: number): number {
  const i = Math.floor(raw);
  const f = clamp((raw - i - 0.1) / 0.8, 0, 1);
  return i + f * f * (3 - 2 * f);
}

export function modeAt(p: number): Mode {
  for (const [name, [from, to]] of Object.entries(LEGS)) if (p >= from && p <= to) return name as Vehicle;
  return 'walk';
}

/** Where a vehicle stands relative to the middle of the screen: 0 while it is being ridden, otherwise parked in the world. */
export const offsetOf = (v: Vehicle, p: number) => (clamp(p, LEGS[v][0], LEGS[v][1]) - p) * STEP;

export function startJourney(root: HTMLElement) {
  const all = <T extends HTMLElement>(q: string) => [...root.querySelectorAll<T>(q)];
  const stage = root.querySelector<HTMLElement>('.stage')!;
  const swipe = root.querySelector<HTMLElement>('.swipe')!;
  const walkers = root.querySelector<HTMLElement>('.walkers')!;
  const canvas = root.querySelector<HTMLCanvasElement>('canvas')!;
  const [scenes, stops, vehicles, near] = [all('[data-scene]'), all('[data-stop]'), all('[data-vehicle]'), all('[data-near]')];
  const legs = all<HTMLButtonElement>('[data-leg]');
  const ways = all<HTMLButtonElement>('[data-by]');
  const clouds = all('[data-cloud]');
  const plane = root.querySelector<HTMLElement>('[data-plane]');
  const [back, next] = [root.querySelector<HTMLButtonElement>('[data-back]')!, root.querySelector<HTMLButtonElement>('[data-next]')!];
  const now = root.querySelector<HTMLElement>('[data-now]')!;
  const names = stops.map((el) => el.dataset.stop!);
  const page = root.parentElement!;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia(PHONE);
  const snow = makeSnow(canvas);
  const last = SCENES.length - 1;
  let p = -1, running = false, unit = 1, half = 720, at = -1, size = '', fly = false;

  /** On a computer the Himalaya is the top of the page, so this part starts one scene later. */
  const first = () => (phone.matches ? 0 : 1);
  /** A phone reports a new window size whenever its address bar slides away. Only a real change of the picture counts. */
  const measure = () => {
    const now = `${stage.clientWidth} ${stage.clientHeight}`;
    if (now === size) return false;
    size = now;
    unit = root.querySelector('.world')!.clientHeight / 900;
    half = (stage.clientWidth * (phone.matches ? 0.5 : 0.62)) / unit;
    stage.style.setProperty('--u', `${unit}px`);
    snow.measure();
    return true;
  };
  const target = () => {
    const box = root.getBoundingClientRect();
    const raw = phone.matches
      ? (swipe.scrollLeft / Math.max(1, swipe.scrollWidth - swipe.clientWidth)) * last
      : 1 + clamp(-box.top / (box.height - innerHeight), 0, 1) * (last - 1);
    return still.matches ? Math.round(raw) : clamp(ease(raw), first(), last);
  };
  const put = (el: HTMLElement, x: number, reach: number, y = 0) => {
    const seen = Math.abs(x) < half + reach;
    el.style.visibility = seen ? 'visible' : 'hidden';
    if (seen) el.style.transform = `translate3d(${(x * unit).toFixed(1)}px, ${(y * unit).toFixed(1)}px, 0)`;
  };

  function arrive(i: number) {
    const moved = at !== -1;
    at = i;
    stops.forEach((el, n) => el.classList.toggle('shown', n === i));
    page.dataset.at = String(i);
    now.textContent = names[i];
    back.disabled = i === 0;
    next.disabled = i === last;
    back.setAttribute('aria-label', i > 0 ? `Back to ${names[i - 1]}` : 'Back');
    next.setAttribute('aria-label', i < last ? `On to ${names[i + 1]}` : 'Next');
    if (moved && phone.matches && scrollY > 0) scrollTo({ top: 0, behavior: 'instant' });
  }

  function draw() {
    const road = p * STEP;
    const mode = modeAt(p);
    scenes.forEach((el) => put(el, (Number(el.dataset.scene) - p) * STEP, 680));
    near.forEach((el) => put(el, (Number(el.dataset.near) - p) * STEP * 2.1, 260));
    vehicles.forEach((el) => {
      const v = el.dataset.vehicle as Vehicle;
      const riding = mode === v;
      const y = v === 'boat' ? Math.sin(road / 46) * 3 : riding ? Math.sin(road / 19) * 1.3 : 0;
      put(el, offsetOf(v, p), v === 'train' ? 1500 : 320, y);
      el.style.setProperty('--roll', String(((clamp(p, LEGS[v][0], LEGS[v][1]) * STEP) / 20) * 57.3));
      el.classList.toggle('ridden', riding || (v === 'train' && p <= 2.04));
    });
    stage.style.setProperty('--near', String(phone.matches ? clamp(1.25 - p * 3.4, 0, 1) : 0));
    stage.style.setProperty('--row', (Math.sin(road / 40) * 14).toFixed(1));
    stage.style.setProperty('--dip', Math.cos(road / 40).toFixed(2));
    if (fly) {
      clouds.forEach((el) => put(el, (Number(el.dataset.cloud) - p) * STEP * 1.5, 200));
      if (plane) plane.style.transform = `translate3d(0, ${(Math.sin(road / 90) * 14 * unit).toFixed(1)}px, 0) rotate(${(Math.sin(road / 130) * -2.5).toFixed(2)}deg)`;
    }
    walkers.style.visibility = mode === 'walk' && !(still.matches && p < last) ? 'visible' : 'hidden';
    walkers.style.setProperty('--swing', String(Math.sin(road / 15) * 24));
    walkers.style.setProperty('--hop', `${Math.abs(Math.sin(road / 15)) * -4 * unit}px`);
    walkers.dataset.frame = Math.sin(road / 15) > 0 ? 'a' : 'b';
    legs.forEach((el) => {
      if (el.dataset.leg === mode) el.setAttribute('aria-current', 'step');
      else el.removeAttribute('aria-current');
    });
    canvas.style.opacity = String(clamp(1.1 - p * 1.4, 0, 1));
    stage.style.setProperty('--snow', String(clamp(1.3 - p * 1.6, 0, 1)));
    stage.classList.toggle('dark', p > 5.55);
    root.classList.toggle('dark', p > 5.55);
    document.documentElement.classList.toggle('dusk', p > 5.55);
    const i = clamp(Math.round(p), first(), last);
    if (i !== at) arrive(i);
  }

  let before = 0, wind = 0;
  function tick(time: number) {
    const goal = target();
    const gap = goal - p;
    const was = p;
    p = still.matches || Math.abs(gap) < 0.0006 ? goal : p + gap * 0.16;
    draw();
    const snowing = phone.matches && p < 0.8;
    if (snowing) {
      const dt = Math.min(0.05, (time - (before || time)) / 1000);
      if (dt) wind += (clamp(((p - was) * STEP) / dt / 14, -45, 45) - wind) * 0.05;
      snow.step(time, dt, wind);
    }
    before = time;
    if (p !== goal || (snowing && !still.matches && !document.hidden)) requestAnimationFrame(tick);
    else running = false;
  }
  const wake = () => {
    if (running) return;
    running = true;
    before = 0;
    requestAnimationFrame(tick);
  };
  function go(stop: number) {
    const behavior = still.matches ? 'auto' : 'smooth';
    if (phone.matches) swipe.scrollTo({ left: (stop / last) * (swipe.scrollWidth - swipe.clientWidth), behavior });
    else scrollTo({ top: root.getBoundingClientRect().top + scrollY + ((stop - 1) / (last - 1)) * (root.offsetHeight - innerHeight), behavior });
  }

  /** Train or plane. The choice is the traveller's own, so the fares below change with it. */
  function travelBy(plane: boolean) {
    fly = plane;
    stage.classList.toggle('fly', fly);
    ways.forEach((el) => el.setAttribute('aria-pressed', String((el.dataset.by === 'flight') === fly)));
    if (p >= 0) draw();
  }
  const heard = () => travelBy(savedBasics().travel === 'flight');
  ways.forEach((el) => el.addEventListener('click', () => {
    const b = savedBasics(), flight = el.dataset.by === 'flight';
    if (flight !== (b.travel === 'flight')) keepBasics({ ...b, travel: flight ? 'flight' : 'ac3' });
    travelBy(flight);
  }));
  addEventListener('elves:basics', heard);
  heard();

  legs.forEach((el) => el.addEventListener('click', () => { if (fly) ways[0]?.click(); go(Number(el.dataset.to)); }));
  back.addEventListener('click', () => go(Math.max(0, at - 1)));
  next.addEventListener('click', () => go(Math.min(last, at + 1)));
  measure();
  p = target();
  draw();
  wake();
  addEventListener('scroll', wake, { passive: true });
  swipe.addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', wake);
  addEventListener('resize', () => { if (measure()) { draw(); wake(); } });
}
