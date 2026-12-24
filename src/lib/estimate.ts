// Turns a trip into a cost, line by line, with a plain note on where each line came from.
import { hopBetween, journeyBetween, type Rates, type Step } from './travel';
import type { City, Day, Item, Place, Style, Trip } from './types';

export interface Known {
  places: Map<string, Place>;
  cities: Map<string, City>;
  rates: Rates;
}
export type LineId = 'travel' | 'stay' | 'food' | 'around' | 'todo' | 'cushion';
export interface Line { id: LineId; label: string; ours: number; amount: number; own: boolean; how: string[] }
export interface Estimate {
  lines: Line[];
  line: (id: LineId) => Line;
  total: number;
  perPerson: number;
  /** Cost of each day, for the coaches. */
  days: number[];
  unpriced: string[];
}

export const rupees = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
export const node = (id: string, k: Known) => k.places.get(id) ?? k.cities.get(id);
export const signal = (total: number, budget: number) => (!budget || total < budget * 0.9 ? 'go' : total <= budget ? 'caution' : 'stop');

/** A place's own price, or the average of the places that have one. */
export function price(place: Place, kind: 'room' | 'food', style: Style, k: Known): { value: number; average: boolean } {
  const own = place.costs[kind][style];
  if (own !== null) return { value: own, average: false };
  const all = [...k.places.values()].map((p) => p.costs[kind][style]).filter((n): n is number => n !== null);
  const value = all.length ? all.reduce((a, b) => a + b, 0) / all.length : 0;
  return { value: Math.round(value / 10) * 10, average: true };
}

/** The journey that starts day `i`: from home on the first day, or from yesterday's place. */
export function arrival(trip: Trip, i: number, k: Known): Step[] {
  const from = node(i === 0 ? trip.from : trip.days[i - 1].place, k);
  const to = node(trip.days[i].place, k);
  return from && to && from.id !== to.id ? journeyBetween(from, to, trip, k.rates, trip.days[i].by) : [];
}
export function wayHome(trip: Trip, k: Known): Step[] {
  const from = trip.days.length ? node(trip.days[trip.days.length - 1].place, k) : undefined;
  const to = node(trip.from, k);
  return trip.goHome && from && to && from.id !== to.id ? journeyBetween(from, to, trip, k.rates, trip.homeBy) : [];
}

const located = (i: Item): i is Item & { lat: number; lon: number } => i.lat !== undefined && i.lon !== undefined;

/** The hop that brings you to each stop. The first starts from the middle of town. Null when we do not know where a stop is. */
export function hopsOf(day: Day, trip: Trip, k: Known): (Step | null)[] {
  let at: { lat: number; lon: number } | undefined = node(day.place, k);
  return day.items.map((item) => {
    if (!located(item) || !at) return null;
    const step = hopBetween(at, item, trip.style, trip.people, k.rates);
    at = item;
    return step;
  });
}
export function hopBack(day: Day, trip: Trip, k: Known): Step | null {
  const last = day.items.filter(located).at(-1);
  const town = node(day.place, k);
  return last && town ? hopBetween(last, town, trip.style, trip.people, k.rates) : null;
}

const sum = (n: number[]) => n.reduce((a, b) => a + b, 0);
const LONG = new Set(['train', 'flight']);
const MEALS: Record<Style, string> = { saver: 'two simple meals a day', comfort: 'a simple meal and a restaurant meal a day', treat: 'a simple breakfast and two restaurant meals a day' };

export function estimate(trip: Trip, k: Known): Estimate {
  const rooms = Math.ceil(trip.people / 2);
  const nights = Math.max(0, trip.days.length - 1);
  const unpriced: string[] = [];
  const averaged = { room: new Set<string>(), food: new Set<string>() };
  const how: Record<LineId, string[]> = { travel: [], stay: [], food: [], around: [], todo: [], cushion: ['Ten percent on top, for tea, tips and small surprises.'] };

  const perDay = trip.days.map((day, i) => {
    const place = k.places.get(day.place);
    const steps = arrival(trip, i, k);
    const long = steps.some((s) => LONG.has(s.mode));
    const travel = sum(steps.filter((s) => LONG.has(s.mode) || !long).map((s) => s.cost));
    const local = sum(steps.filter((s) => long && !LONG.has(s.mode)).map((s) => s.cost));
    for (const s of steps) if (LONG.has(s.mode) || !long) how.travel.push(`${s.from} to ${s.to}: ${s.mode}, about ${s.km} km, ${rupees(s.cost)}`);
    const hops = sum([...hopsOf(day, trip, k), hopBack(day, trip, k)].map((s) => s?.cost ?? 0));
    const todo = sum(day.items.map((item) => {
      if (item.cost === null) unpriced.push(item.name);
      return (item.cost ?? 0) * trip.people;
    }));
    let stay = 0;
    let food = 0;
    if (place) {
      const f = price(place, 'food', trip.style, k);
      food = f.value * trip.people;
      if (f.average) averaged.food.add(place.name);
      if (i < nights) {
        const r = price(place, 'room', trip.style, k);
        stay = r.value * rooms;
        if (r.average) averaged.room.add(place.name);
      }
    }
    return { travel, around: local + hops, todo, stay, food };
  });

  const back = wayHome(trip, k);
  const backLong = back.some((s) => LONG.has(s.mode));
  const backTravel = sum(back.filter((s) => LONG.has(s.mode) || !backLong).map((s) => s.cost));
  const backLocal = sum(back.map((s) => s.cost)) - backTravel;
  for (const s of back) if (LONG.has(s.mode) || !backLong) how.travel.push(`${s.from} to ${s.to}: ${s.mode}, about ${s.km} km, ${rupees(s.cost)}`);

  how.stay.push(`${nights} ${nights === 1 ? 'night' : 'nights'}, ${rooms} ${rooms === 1 ? 'room' : 'rooms'} for two.`);
  how.food.push(`${trip.days.length} days for ${trip.people}, each with ${MEALS[trip.style]}.`);
  how.around.push('Autos, buses, cabs and ferries between the stops, and to and from the stations.');
  how.todo.push('Entry fees and food stops, for everyone.');
  if (averaged.room.size) how.stay.push(`No room price found for ${[...averaged.room].join(', ')}, so this uses the average of our other places.`);
  if (averaged.food.size) how.food.push(`No food price found for ${[...averaged.food].join(', ')}, so this uses the average of our other places.`);
  if (unpriced.length) how.todo.push(`Not counted, because we could not confirm a price: ${unpriced.join(', ')}.`);

  const ours: [LineId, string, number][] = [
    ['travel', 'Between places', sum(perDay.map((d) => d.travel)) + backTravel],
    ['stay', 'Rooms', sum(perDay.map((d) => d.stay))],
    ['food', 'Food', sum(perDay.map((d) => d.food))],
    ['around', 'Getting around', sum(perDay.map((d) => d.around)) + backLocal],
    ['todo', 'Things to do', sum(perDay.map((d) => d.todo))],
  ];
  const lines: Line[] = ours.map(([id, label, n]) => ({ id, label, ours: Math.round(n), amount: Math.round(trip.own[id] ?? n), own: id in trip.own, how: how[id] }));
  const cushion = Math.round((sum(lines.map((l) => l.amount)) * 0.1) / 10) * 10;
  lines.push({ id: 'cushion', label: 'Ten percent spare', ours: cushion, amount: Math.round(trip.own.cushion ?? cushion), own: 'cushion' in trip.own, how: how.cushion });
  const total = sum(lines.map((l) => l.amount));
  return {
    lines,
    line: (id) => lines.find((l) => l.id === id)!,
    total,
    perPerson: Math.round(total / Math.max(1, trip.people)),
    days: perDay.map((d) => Math.round(d.travel + d.around + d.todo + d.stay + d.food)),
    unpriced,
  };
}
