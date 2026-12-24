// Trips are kept in this browser, and shared inside the link itself. Nothing is sent to a server.
import type { Trip } from './types';

const KEY = 'elves.trips';

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream as unknown as TransformStream<Uint8Array, Uint8Array>);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

export function isTrip(t: unknown): t is Trip {
  const x = t as Trip;
  return (
    !!x && x.v === 1 && typeof x.id === 'string' && typeof x.name === 'string' && typeof x.from === 'string' &&
    /^\d{4}-\d\d-\d\d$/.test(x.start) && x.people > 0 && x.people <= 40 && Number.isFinite(x.budget) &&
    ['saver', 'comfort', 'treat'].includes(x.style) && ['sleeper', 'ac3', 'ac2', 'flight'].includes(x.travel) &&
    typeof x.own === 'object' && x.own !== null && Array.isArray(x.days) && x.days.length <= 60 &&
    x.days.every((d) => typeof d.place === 'string' && Array.isArray(d.items) && d.items.every((i) => typeof i.name === 'string' && /^\d\d:\d\d$/.test(i.time) && (i.cost === null || Number.isFinite(i.cost))))
  );
}

export async function encodeTrip(trip: Trip): Promise<string> {
  const bytes = await pipe(new TextEncoder().encode(JSON.stringify(trip)), new CompressionStream('deflate-raw'));
  return btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join('')).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

export async function decodeTrip(code: string): Promise<Trip | null> {
  try {
    const raw = atob(code.replaceAll('-', '+').replaceAll('_', '/'));
    const bytes = await pipe(Uint8Array.from(raw, (c) => c.charCodeAt(0)), new DecompressionStream('deflate-raw'));
    const trip: unknown = JSON.parse(new TextDecoder().decode(bytes));
    return isTrip(trip) ? trip : null;
  } catch {
    return null;
  }
}

export function savedTrips(): Trip[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(list) ? list.filter(isTrip) : [];
  } catch {
    return [];
  }
}
/** Newest first. Returns false when the browser refuses to store it. */
export function saveTrip(trip: Trip): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify([trip, ...savedTrips().filter((t) => t.id !== trip.id)].slice(0, 30)));
    return true;
  } catch {
    return false;
  }
}
export function removeTrip(id: string) {
  localStorage.setItem(KEY, JSON.stringify(savedTrips().filter((t) => t.id !== id)));
}
