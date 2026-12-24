import type { Point } from './types';

const RAD = Math.PI / 180;

/** Straight-line distance in km. */
export function distance(a: Point, b: Point): number {
  const h =
    Math.sin(((b.lat - a.lat) * RAD) / 2) ** 2 +
    Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(((b.lon - a.lon) * RAD) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** Shortest order to visit `places`, starting from `home` and, if `back`, returning there. Exact up to 8 places. */
export function bestOrder<T extends Point>(home: Point, places: T[], back: boolean): T[] {
  if (places.length < 2) return [...places];
  if (places.length > 8) {
    const left = [...places];
    const out: T[] = [];
    let at: Point = home;
    while (left.length) {
      left.sort((a, b) => distance(at, a) - distance(at, b));
      at = left[0];
      out.push(left.shift()!);
    }
    return out;
  }
  let best: T[] = [];
  let bestKm = Infinity;
  const walk = (at: Point, left: T[], done: T[], km: number) => {
    if (km >= bestKm) return;
    if (!left.length) {
      const total = km + (back ? distance(at, home) : 0);
      if (total < bestKm) { bestKm = total; best = done; }
      return;
    }
    left.forEach((p, i) => walk(p, left.toSpliced(i, 1), [...done, p], km + distance(at, p)));
  };
  walk(home, places, [], 0);
  return best;
}
