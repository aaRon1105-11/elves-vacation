// Things worth announcing about a trip, most urgent first.
import { arrival, hopsOf, rupees, type Estimate, type Known } from './estimate';
import { hours } from './show';
import { dateOf } from './trip';
import type { Trip } from './types';

export interface Notice { day?: number; text: string }
const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

export function notices(trip: Trip, est: Estimate, k: Known): Notice[] {
  const out: Notice[] = [];
  if (trip.budget && est.total > trip.budget) out.push({ text: `This trip is ${rupees(est.total - trip.budget)} over your budget. Try a different class of travel, or cheaper rooms.` });
  trip.days.forEach((day, i) => {
    const place = k.places.get(day.place);
    const weekday = dateOf(trip, i).toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' });
    const long = arrival(trip, i, k).reduce((n, s) => n + s.minutes, 0);
    if (i > 0 && long > 14 * 60) out.push({ day: i, text: `Day ${i + 1}: getting to ${place?.name} takes about ${hours(long)}. Add a day before it, or choose a faster way.` });
    const hops = hopsOf(day, trip, k);
    day.items.forEach((item, n) => {
      const stop = item.ref ? place?.stops.find((s) => s.id === item.ref) : undefined;
      if (stop?.closed?.includes(weekday)) out.push({ day: i, text: `Day ${i + 1}: ${item.name} is closed on ${weekday}s.` });
      const next = day.items[n + 1];
      if (next && toMinutes(item.time) + item.minutes + (hops[n + 1]?.minutes ?? 0) > toMinutes(next.time) + 10)
        out.push({ day: i, text: `Day ${i + 1}: ${item.name} runs into ${next.name}. Move one of them later.` });
    });
  });
  return out;
}
