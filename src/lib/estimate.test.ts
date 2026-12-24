import { describe, expect, it } from 'vitest';
import { bestOrder, distance } from './geo';
import { fareAt, hopBetween, journeyBetween, type Rates } from './travel';
import { estimate, signal, type Known } from './estimate';
import { fillDay, makeTrip } from './trip';
import { decodeTrip, encodeTrip } from './share';
import type { Place, Stop, Trip } from './types';

const rates: Rates = {
  trains: {
    sleeper: [[200, 150], [1000, 550], [2000, 800]],
    ac3: [[200, 500], [1000, 1450], [2000, 2100]],
    ac2: [[200, 700], [1000, 2050], [2000, 3050]],
  },
  flightPerKm: 5,
  busPerKm: 1.5,
  acBusPerKm: 2.5,
  cabPerKm: 14,
  auto: { minimum: 30, includesKm: 1.5, perKm: 18 },
  cityBus: 15,
};
const stop = (id: string, lat: number, lon: number, cost: number | null, time: Stop['time'], closed: string | null = null): Stop => ({
  id, name: id, kind: 'sight', lat, lon, cost, minutes: 60, time, closed, note: '', source: 'https://a.b/c',
});
const place = (id: string, lat: number, lon: number, room: number | null, stops: Stop[] = []): Place => ({
  id, name: id, hindi: 'क', local: null, localLang: null, state: 'X', lat, lon, elevationM: 1,
  rail: { station: `${id} Jn`, code: 'XX', lat, lon, roadKm: 0 },
  onward: { mode: 'auto', to: 'town', km: 3, minutes: 10, cost: 60, source: 'https://a.b/c', foodCity: null },
  air: { airport: `${id} airport`, code: 'XXX', roadKm: 20 },
  season: { best: '', lateDecember: '', source: '' },
  costs: { room: { saver: room, comfort: room && room * 2, treat: null }, food: { saver: 300, comfort: 600, treat: 1200 }, local: { saver: null, comfort: null, treat: null }, source: 'https://a.b/c', foodCity: null },
  stops,
});
const mumbai = place('mumbai', 18.94, 72.84, 1000, [stop('fort', 18.93, 72.83, 50, 'morning'), stop('cafe', 18.931, 72.831, 200, 'midday'), stop('sea', 18.95, 72.82, 0, 'evening'), stop('shut', 18.94, 72.83, 10, 'morning', 'Saturday')]);
const goa = place('goa', 15.49, 73.83, 1500);
const pune = place('pune', 18.52, 73.86, null);
const known: Known = { places: new Map([mumbai, goa, pune].map((p) => [p.id, p])), cities: new Map(), rates };
const trip = (over: Partial<Trip> = {}): Trip => ({
  v: 1, id: 't', name: 'Test', from: 'mumbai', start: '2026-12-26', people: 2, style: 'saver', travel: 'ac3', budget: 20000, goHome: true, own: {},
  days: [{ id: 'a', place: 'goa', items: [] }, { id: 'b', place: 'goa', items: [] }], ...over,
});

describe('distance and order', () => {
  it('measures Mumbai to Goa at about 400 km', () => expect(distance(mumbai, goa)).toBeGreaterThan(380));
  it('visits the nearest place first when that is shortest', () => {
    expect(bestOrder(mumbai, [goa, pune], false).map((p) => p.id)).toEqual(['pune', 'goa']);
  });
});

describe('train fares', () => {
  it('returns a known fare exactly', () => expect(fareAt(rates.trains, 1000, 'ac3')).toBe(1450));
  it('reads between two trains', () => expect(fareAt(rates.trains, 1500, 'sleeper')).toBe(675));
  it('charges the shortest fare below the table', () => expect(fareAt(rates.trains, 60, 'sleeper')).toBe(150));
  it('keeps rising past the table', () => expect(fareAt(rates.trains, 2400, 'ac2')).toBeGreaterThan(3050));
});

describe('getting around', () => {
  it('walks a short hop for free', () => expect(hopBetween(mumbai, { lat: 18.945, lon: 72.842 }, 'treat', 4, rates)).toMatchObject({ mode: 'walk', cost: 0 }));
  it('splits a big group over two autos', () => {
    const near = { lat: 18.98, lon: 72.84 };
    expect(hopBetween(mumbai, near, 'comfort', 4, rates).cost).toBe(2 * hopBetween(mumbai, near, 'comfort', 3, rates).cost);
  });
  it('uses the city bus for a saver', () => expect(hopBetween(mumbai, { lat: 19.02, lon: 72.84 }, 'saver', 2, rates)).toMatchObject({ mode: 'bus', cost: 30 }));
});

describe('journeys between places', () => {
  it('goes train, then the last mile', () => expect(journeyBetween(mumbai, goa, trip(), rates).map((s) => s.mode)).toEqual(['train', 'auto']));
  it('takes the road when two places are close', () => expect(journeyBetween(mumbai, pune, trip(), rates).map((s) => s.mode)).toEqual(['bus']));
  it('flies only when it is far enough to be worth it', () => {
    const kolhapur = place('kolhapur', 16.7, 74.24, 1000);
    expect(journeyBetween(mumbai, kolhapur, trip({ travel: 'flight' }), rates)[0].mode).toBe('train');
    const delhi = place('delhi', 28.64, 77.22, 1000);
    expect(journeyBetween(mumbai, delhi, trip({ travel: 'flight' }), rates).map((s) => s.mode)).toEqual(['cab', 'flight', 'cab']);
  });
});

describe('the estimate', () => {
  it('counts nights, rooms and meals', () => {
    const e = estimate(trip({ people: 3 }), known);
    expect(e.line('stay').amount).toBe(1500 * 2 * 1);
    expect(e.line('food').amount).toBe(300 * 3 * 2);
  });
  it('charges the way home only when asked', () => {
    expect(estimate(trip(), known).line('travel').amount).toBe(2 * estimate(trip({ goHome: false }), known).line('travel').amount);
  });
  it('fills a missing room price with the average and says so', () => {
    const e = estimate(trip({ days: [{ id: 'a', place: 'pune', items: [] }, { id: 'b', place: 'pune', items: [] }] }), known);
    expect(e.line('stay').amount).toBe(1250);
    expect(e.line('stay').how.join(' ')).toMatch(/average/);
  });
  it('adds up, and uses your own figure when you give one', () => {
    const e = estimate(trip({ own: { stay: 999 } }), known);
    expect(e.line('stay').amount).toBe(999);
    expect(e.total).toBe(e.lines.reduce((sum, l) => sum + l.amount, 0));
  });
  it('lists stops with no confirmed price instead of guessing', () => {
    const items = [{ id: 'x', name: 'Mystery', time: '10:00', minutes: 60, cost: null }];
    expect(estimate(trip({ days: [{ id: 'a', place: 'goa', items }] }), known).unpriced).toEqual(['Mystery']);
  });
});

describe('signal', () => {
  it.each([[89, 'go'], [90, 'caution'], [100, 'caution'], [101, 'stop']] as const)('%i%% is %s', (n, s) => expect(signal(n, 100)).toBe(s));
  it('is green with no budget', () => expect(signal(500, 0)).toBe('go'));
});

describe('filling days', () => {
  it('skips a place on its closing day and keeps time order', () => {
    const items = fillDay(mumbai, '2026-12-26', new Set(), false);
    expect(items.map((i) => i.ref)).toEqual(['fort', 'cafe', 'sea']);
  });
  it('leaves the morning free after a long journey', () => expect(fillDay(mumbai, '2026-12-28', new Set(), true).every((i) => i.time >= '12:00')).toBe(true));
  it('gives each place its nights', () => {
    const t = makeTrip({ from: 'pune', stays: [{ place: 'goa', nights: 2 }, { place: 'mumbai', nights: 1 }], start: '2026-12-26', people: 2, style: 'saver', travel: 'ac3', budget: 1, goHome: true, fill: true }, known);
    expect(t.days.map((d) => d.place)).toEqual(['goa', 'goa', 'mumbai', 'mumbai']);
  });
});

describe('sharing', () => {
  it('survives the round trip, Hindi included', async () => {
    const t = trip({ name: 'शुभ यात्रा' });
    expect(await decodeTrip(await encodeTrip(t))).toEqual(t);
  });
  it('rejects a broken link', async () => expect(await decodeTrip('not-a-trip')).toBeNull());
});
