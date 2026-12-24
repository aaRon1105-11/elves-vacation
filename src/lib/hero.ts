// The top of the home page on a computer: snow, and a train that pulls in on load and pulls out as you scroll.
import { makeSnow } from './snow';

export function startHero(root: HTMLElement) {
  const train = root.querySelector<HTMLElement>('.train');
  const photo = root.querySelector<HTMLElement>('.photo');
  const canvas = root.querySelector<HTMLCanvasElement>('canvas')!;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const snow = makeSnow(canvas);
  const ARRIVE = 2800;
  let w = 0, unit = 1, wind = 0, lastX = 0, began = 0, before = 0, seen = true;

  const measure = () => {
    w = root.clientWidth;
    unit = root.clientHeight / 900;
    root.style.setProperty('--u', `${unit}px`);
    snow.measure();
  };
  const frame = (time: number) => {
    if (!seen) return;
    began ||= time;
    const dt = Math.min(0.05, (time - (before || time)) / 1000);
    before = time;
    const t = still ? 1 : Math.min(1, (time - began) / ARRIVE);
    const x = still ? 0 : -((1 - t) ** 3) * (w / unit + 900) + (scrollY * 1.9) / unit;
    if (train) {
      train.style.transform = `translate3d(${(x * unit).toFixed(1)}px, 0, 0)`;
      train.style.setProperty('--roll', String((x / 20) * 57.3));
    }
    // The photo: the camera eases in as the train stops, then moves along the coach as you scroll.
    if (photo && !still) photo.style.transform = `scale(${(1 + ((1 - t) ** 3) * 0.16 + (scrollY / root.clientHeight) * 0.22).toFixed(4)})`;
    if (dt) wind += (Math.max(-45, Math.min(45, (x - lastX) / dt / 14)) - wind) * 0.05;
    lastX = x;
    snow.step(time, dt, wind);
    if (!still) requestAnimationFrame(frame);
  };
  measure();
  requestAnimationFrame(frame);
  addEventListener('resize', () => { measure(); if (still) requestAnimationFrame(frame); });
  // Stops drawing when it is off screen, or hidden on a phone.
  new IntersectionObserver(([e]) => {
    const back = e.isIntersecting && !seen;
    seen = e.isIntersecting;
    if (back) { before = 0; requestAnimationFrame(frame); }
  }).observe(canvas);
}
