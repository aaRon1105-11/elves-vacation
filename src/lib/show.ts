// Small helpers for showing numbers, and the basics a traveller fills in once.
import { known } from './data';
import { to } from './link';
import type { Wish } from './trip';
import type { Hop, Style, Travel } from './types';

export const hours = (min: number) => {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = Math.round((min % 60) / 5) * 5;
  return h >= 10 || !m ? `${Math.round(min / 60)} hr` : `${h} hr ${m} min`;
};
export const HOP: Record<Hop, string> = { walk: 'Walk', auto: 'Auto', bus: 'Bus', cab: 'Cab', metro: 'Metro', ferry: 'Ferry', train: 'Train', flight: 'Flight' };
export const STYLES: [Style, string][] = [['saver', 'Low cost'], ['comfort', 'Middle'], ['treat', 'Comfortable']];
export const TRAVELS: [Travel, string][] = [['sleeper', 'Train, sleeper'], ['ac3', 'Train, third AC'], ['ac2', 'Train, second AC'], ['flight', 'Flight if it is far']];
export const IRCTC = 'https://www.irctc.co.in/nget/train-search';
export const ECATERING = 'https://www.ecatering.irctc.co.in/';

export interface Basics { from: string; start: string; people: number; style: Style; travel: Travel; budget: number; goHome: boolean }
const KEY = 'elves.basics';
export const isoToday = (plus = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + plus);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const plainBasics = (): Basics => ({ from: 'mumbai', start: isoToday(14), people: 2, style: 'comfort', travel: 'ac3', budget: 30000, goHome: true });
export function savedBasics(): Basics {
  try {
    const b = { ...plainBasics(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } as Basics;
    if (!known.cities.has(b.from) && !known.places.has(b.from)) b.from = 'mumbai';
    if (b.start < isoToday()) b.start = isoToday(14);
    return b;
  } catch {
    return plainBasics();
  }
}
/** Remembers the basics and tells the rest of the page, but only when something really changed. */
export function keepBasics(b: Basics) {
  try {
    const text = JSON.stringify(b);
    if (localStorage.getItem(KEY) === text) return;
    localStorage.setItem(KEY, text);
  } catch { /* private window: nothing to keep */ }
  dispatchEvent(new Event('elves:basics'));
}
export const wishLink = (w: Wish) => to(`/plan#new=${encodeURIComponent(JSON.stringify(w))}`);
export function readWish(text: string): Wish | null {
  try {
    const w = JSON.parse(decodeURIComponent(text)) as Wish;
    const stays = w.stays.filter((s) => known.places.has(s.place) && s.nights >= 1 && s.nights <= 14).slice(0, 12);
    const okFrom = known.cities.has(w.from) || known.places.has(w.from);
    return stays.length && okFrom && /^\d{4}-\d\d-\d\d$/.test(w.start) && w.people > 0 && w.people <= 40 ? { ...w, stays } : null;
  } catch {
    return null;
  }
}
