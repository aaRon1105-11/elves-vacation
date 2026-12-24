// How people get from one point to the next, how long it takes and what it costs.
import { distance } from './geo';
import type { City, Hop, Place, Point, Style, TrainClass, Travel, Trip } from './types';

/** Fare points by class: [km, rupees], rising. */
export type Fares = Record<TrainClass, [number, number][]>;
export interface Rates {
  trains: Fares;
  flightPerKm: number;
  busPerKm: number;
  acBusPerKm: number;
  cabPerKm: number;
  auto: { minimum: number; includesKm: number; perKm: number };
  /** One city bus ride. */
  cityBus: number;
}
export interface Step {
  mode: Hop;
  from: string;
  to: string;
  km: number;
  minutes: number;
  /** Station codes, on train legs. */
  codes?: [string, string];
  /** Rupees for the whole group. */
  cost: number;
}

/** Roads and railways bend. These turn a straight line into a usual route length. */
export const ROAD_BEND = 1.35;
export const RAIL_BEND = 1.25;
const KMH: Record<Hop, number> = { walk: 4.5, auto: 18, bus: 32, cab: 38, metro: 32, ferry: 10, train: 55, flight: 600 };
const minutes = (mode: Hop, km: number) => Math.max(5, Math.round(((km / KMH[mode]) * 60) / 5) * 5);

/** Reads a fare off a line drawn through real trains. */
export function fareAt(fares: Fares, km: number, cls: TrainClass): number {
  const s = fares[cls];
  if (km <= s[0][0]) return s[0][1];
  let i = s.findIndex(([at]) => at >= km);
  if (i === -1) i = s.length - 1;
  const [[ka, a], [kb, b]] = [s[i - 1], s[i]];
  return Math.round(a + ((b - a) * (km - ka)) / (kb - ka));
}
/** One hop inside a town, or out to a sight and back. */
export function hopBetween(a: Point, b: Point, style: Style, people: number, rates: Rates): Step {
  const km = Math.round(distance(a, b) * ROAD_BEND * 10) / 10;
  const step = (mode: Hop, cost: number): Step => ({ mode, from: '', to: '', km, minutes: minutes(mode, km), cost: Math.round(cost) });
  if (km <= 1.2) return step('walk', 0);
  if (km > 30) return style === 'saver' ? step('bus', km * rates.busPerKm * people) : step('cab', km * rates.cabPerKm * Math.ceil(people / 4));
  if (style === 'treat') return step('cab', Math.max(150, km * rates.cabPerKm) * Math.ceil(people / 4));
  if (style === 'saver' && km > 3) return step('bus', rates.cityBus * people);
  return step('auto', (rates.auto.minimum + Math.max(0, km - rates.auto.includesKm) * rates.auto.perKm) * Math.ceil(people / 3));
}

export type Node = City | Place;
const isPlace = (n: Node): n is Place => 'rail' in n;
const stationOf = (n: Node) => (isPlace(n) ? n.rail : { station: n.station, code: n.code, lat: n.lat, lon: n.lon, roadKm: 0 });

/** The steps between station and town. */
function lastMile(n: Place, people: number, rates: Rates, arriving: boolean): Step[] {
  const { mode, to, km, minutes: m, cost } = n.onward;
  if (km < 0.8) return [];
  const each = cost ?? (mode === 'auto' ? null : mode === 'cab' ? null : km * rates.busPerKm + 5);
  const total = each !== null ? each * people : mode === 'cab' ? km * rates.cabPerKm * Math.ceil(people / 4) : (rates.auto.minimum + Math.max(0, km - rates.auto.includesKm) * rates.auto.perKm) * Math.ceil(people / 3);
  const ends = [n.rail.station, to];
  if (!arriving) ends.reverse();
  return [{ mode, from: ends[0], to: ends[1], km, minutes: m, cost: Math.round(total) }];
}

/** Ways to cover a long stretch. */
export type By = Travel | 'bus' | 'cab';
type Who = Pick<Trip, 'people' | 'style' | 'travel'>;

const lineOf = (a: Node, b: Node) => ({ line: distance(a, b), roadKm: Math.round(distance(a, b) * ROAD_BEND) });

/** Straight-line km from which a flight is worth offering. */
const FLY_FROM = 350;

/** What we pick when nobody has chosen: the road when it is close, otherwise the traveller's usual way. */
export function usual(a: Node, b: Node, trip: Who): By {
  const { line, roadKm } = lineOf(a, b);
  if (roadKm <= 170) return trip.style === 'treat' ? 'cab' : 'bus';
  if (trip.travel === 'flight') return line > FLY_FROM ? 'flight' : 'ac2';
  return trip.travel;
}

/** Door to door between two places. */
export function journeyBetween(a: Node, b: Node, trip: Who, rates: Rates, by: By = usual(a, b, trip)): Step[] {
  const { people, style } = trip;
  const { line, roadKm } = lineOf(a, b);
  if (roadKm < 3) return [];
  if (by === 'bus' || by === 'cab') {
    const perKm = style === 'saver' ? rates.busPerKm : rates.acBusPerKm;
    const kmh = roadKm > 170 ? (by === 'cab' ? 55 : 45) : KMH[by];
    return [{
      mode: by, from: a.name, to: b.name, km: roadKm, minutes: Math.max(5, Math.round(((roadKm / kmh) * 60) / 5) * 5),
      cost: Math.round(by === 'cab' ? roadKm * rates.cabPerKm * Math.ceil(people / 4) : roadKm * perKm * people),
    }];
  }
  if (by === 'flight') {
    const cab = (km: number, from: string, to: string): Step => ({ mode: 'cab', from, to, km, minutes: minutes('cab', km), cost: Math.round(Math.max(150, km * rates.cabPerKm) * Math.ceil(people / 4)) });
    const [out, into] = [a, b].map((n) => (isPlace(n) ? n.air : { airport: `${n.name} airport`, roadKm: 20 }));
    return [
      cab(out.roadKm || 5, a.name, out.airport),
      { mode: 'flight', from: out.airport, to: into.airport, km: Math.round(line), minutes: minutes('flight', line) + 40, cost: Math.round(line * rates.flightPerKm) * people },
      cab(into.roadKm || 5, into.airport, b.name),
    ];
  }
  const [s1, s2] = [stationOf(a), stationOf(b)];
  const km = Math.round(distance(s1, s2) * RAIL_BEND);
  return [
    ...(isPlace(a) && a.rail.roadKm > 0 ? lastMile(a, people, rates, false) : []),
    { mode: 'train', from: s1.station, to: s2.station, codes: [s1.code, s2.code], km, minutes: minutes('train', km), cost: fareAt(rates.trains, km, by) * people },
    ...(isPlace(b) ? lastMile(b, people, rates, true) : []),
  ];
}

export interface Way { by: By; steps: Step[]; minutes: number; cost: number }
/** Every sensible way to make one stretch, so the traveller can choose. */
export function waysBetween(a: Node, b: Node, trip: Who, rates: Rates): Way[] {
  const { line, roadKm } = lineOf(a, b);
  if (roadKm < 3) return [];
  const rail = distance(stationOf(a), stationOf(b)) > 40;
  const list: By[] = [];
  if (rail) list.push('sleeper', 'ac3', 'ac2');
  if (line > FLY_FROM) list.push('flight');
  if (roadKm <= 900) list.push('bus');
  if (roadKm <= 600) list.push('cab');
  return list.map((by) => {
    const steps = journeyBetween(a, b, trip, rates, by);
    return { by, steps, minutes: steps.reduce((n, s) => n + s.minutes, 0), cost: steps.reduce((n, s) => n + s.cost, 0) };
  });
}