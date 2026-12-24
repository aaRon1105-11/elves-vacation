import placesJson from '../data/places.json';
import citiesJson from '../data/cities.json';
import ratesJson from '../data/rates.json';
import type { Known } from './estimate';
import type { City, Place } from './types';

export const places = placesJson as unknown as Place[];
export const cities = citiesJson as City[];
export const known: Known = {
  places: new Map(places.map((p) => [p.id, p])),
  cities: new Map(cities.map((c) => [c.id, c])),
  rates: ratesJson as unknown as Known['rates'],
};
