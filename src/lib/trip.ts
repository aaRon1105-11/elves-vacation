// Making and changing trips.
import { arrival, type Known } from './estimate';
import type { Day, Item, Place, Stop, Style, TimeOfDay, Travel, Trip } from './types';

export const uid = () => Math.random().toString(36).slice(2, 9);
export const CLOCK: Record<TimeOfDay, string> = { early: '06:30', morning: '09:30', midday: '13:00', afternoon: '15:30', evening: '18:00', night: '20:00' };
const SLOTS: TimeOfDay[][] = [['early', 'morning'], ['midday', 'afternoon'], ['evening', 'night']];

export function dateOf(trip: Pick<Trip, 'start'>, i: number): Date {
  const [y, m, d] = trip.start.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + i));
}
export const showDate = (d: Date, long = false) =>
  d.toLocaleDateString('en-IN', { weekday: long ? 'long' : 'short', day: 'numeric', month: long ? 'long' : 'short', timeZone: 'UTC' });
const weekday = (iso: string) => dateOf({ start: iso }, 0).toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' });
const isoOf = (d: Date) => d.toISOString().slice(0, 10);

export const itemFrom = (s: Stop): Item => ({ id: uid(), ref: s.id, name: s.name, time: CLOCK[s.time], minutes: s.minutes, cost: s.cost, lat: s.lat, lon: s.lon });
export const byTime = (items: Item[]) => [...items].sort((a, b) => a.time.localeCompare(b.time));

/** One stop for the morning, one for midday, one for the evening. Skips what is shut that day or already used. */
export function fillDay(place: Place, iso: string, used: Set<string>, tired: boolean): Item[] {
  const shut = weekday(iso);
  const items: Item[] = [];
  for (const slot of tired ? SLOTS.slice(1) : SLOTS) {
    const next = place.stops.find((s) => slot.includes(s.time) && !used.has(s.id) && !s.closed?.includes(shut));
    if (next) {
      used.add(next.id);
      items.push(itemFrom(next));
    }
  }
  return byTime(items);
}

export interface Wish {
  name?: string;
  from: string;
  stays: { place: string; nights: number }[];
  start: string;
  people: number;
  style: Style;
  travel: Travel;
  budget: number;
  goHome: boolean;
  fill: boolean;
}

export function makeTrip(w: Wish, k: Known): Trip {
  const days: Day[] = w.stays.flatMap((s, i) =>
    Array.from({ length: s.nights + (i === w.stays.length - 1 ? 1 : 0) }, () => ({ id: uid(), place: s.place, items: [] })),
  );
  const names = w.stays.map((s) => k.places.get(s.place)?.name ?? s.place);
  const trip: Trip = {
    v: 1, id: uid(), name: w.name || (names.length > 2 ? `${names[0]} to ${names.at(-1)}` : names.join(' and ')),
    from: w.from, start: w.start, people: w.people, style: w.style, travel: w.travel, budget: w.budget, goHome: w.goHome, days, own: {},
  };
  if (w.fill) {
    const used = new Set<string>();
    trip.days.forEach((day, i) => {
      const place = k.places.get(day.place);
      const minutes = arrival(trip, i, k).reduce((a, s) => a + s.minutes, 0);
      if (place) day.items = fillDay(place, isoOf(dateOf(trip, i)), used, minutes > 180);
    });
  }
  return trip;
}
