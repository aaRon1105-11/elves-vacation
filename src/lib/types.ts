export type Style = 'saver' | 'comfort' | 'treat';
export type TrainClass = 'sleeper' | 'ac3' | 'ac2';
export type Travel = TrainClass | 'flight';
export type Hop = 'walk' | 'auto' | 'bus' | 'cab' | 'metro' | 'ferry' | 'train' | 'flight';
export type StopKind = 'sight' | 'nature' | 'food' | 'culture' | 'activity' | 'market';
export type TimeOfDay = 'early' | 'morning' | 'midday' | 'afternoon' | 'evening' | 'night';
export type Tiers = Record<Style, number | null>;

export interface Point { lat: number; lon: number }

export interface Stop extends Point {
  id: string;
  name: string;
  kind: StopKind;
  /** Rupees for one adult. 0 is free, null is unknown. */
  cost: number | null;
  minutes: number;
  time: TimeOfDay;
  closed: string | null;
  note: string;
  source: string;
}

export interface Place extends Point {
  id: string;
  name: string;
  hindi: string;
  local: string | null;
  localLang: string | null;
  state: string;
  elevationM: number;
  rail: Point & { station: string; code: string; roadKm: number };
  onward: { mode: Hop; to: string; km: number; minutes: number; cost: number | null; note?: string; source: string };
  air: { airport: string; code: string; roadKm: number };
  season: { best: string; lateDecember: string; source: string };
  costs: { room: Tiers; food: Tiers; local: Tiers; source: string; foodCity: string | null };
  stops: Stop[];
}

/** A city people set out from. Places on the map can be starting points too. */
export interface City extends Point { id: string; name: string; hindi: string; station: string; code: string }

export interface Item {
  id: string;
  /** Set when the stop came from our list. */
  ref?: string;
  name: string;
  time: string;
  minutes: number;
  /** Rupees for one adult; null when nobody has given a price. */
  cost: number | null;
  lat?: number;
  lon?: number;
}

export interface Day {
  id: string;
  place: string;
  items: Item[];
  /** How this day's journey is made, when the traveller chose. */
  by?: Travel | 'bus' | 'cab';
}

export interface Trip {
  v: 1;
  id: string;
  name: string;
  from: string;
  start: string;
  people: number;
  style: Style;
  travel: Travel;
  budget: number;
  goHome: boolean;
  homeBy?: Travel | 'bus' | 'cab';
  days: Day[];
  /** Figures the traveller typed in place of ours, by line id. */
  own: Record<string, number>;
}
