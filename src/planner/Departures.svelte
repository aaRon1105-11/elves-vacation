<!-- Ready-made trips on a platform display, priced for your group. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import IndiaMap, { type Dot } from './IndiaMap.svelte';
  import { cities, known } from '../lib/data';
  import { estimate, node, rupees, signal } from '../lib/estimate';
  import { ready } from '../lib/ready';
  import { isoToday, keepBasics, plainBasics, savedBasics, wishLink } from '../lib/show';
  import { makeTrip } from '../lib/trip';
  import type { Point } from '../lib/types';

  let basics = $state(plainBasics());
  let own = $state(false);
  let at = $state(ready[0].id);
  let loaded = $state(false);
  onMount(() => { basics = savedBasics(); loaded = true; });
  $effect(() => { if (loaded) keepBasics($state.snapshot(basics)); });

  const rows = $derived(ready.map((r) => {
    const wish = { ...$state.snapshot(basics), people: Math.min(40, Math.max(1, Math.round(basics.people) || 1)), start: basics.start || isoToday(14), from: own ? basics.from : r.from, name: r.name, stays: r.stays, fill: true };
    const trip = makeTrip(wish, known);
    const total = estimate(trip, known).total;
    return { ...r, wish, start: node(wish.from, known)!, days: trip.days.length, total, light: signal(total, basics.budget) };
  }));
  const row = $derived(rows.find((r) => r.id === at)!);
  const route = $derived<Point[]>([...(row.start.id === row.stays[0].place ? [] : [row.start]), ...row.stays.map((s) => known.places.get(s.place)!)]);
  const dots = $derived.by<Dot[]>(() => {
    const list: Dot[] = row.stays.map((s, i) => { const p = known.places.get(s.place)!; return { id: p.id, name: p.name, lat: p.lat, lon: p.lon, order: i + 1 }; });
    if (!row.stays.some((s) => s.place === row.start.id)) list.push({ id: row.start.id, name: row.start.name, lat: row.start.lat, lon: row.start.lon });
    return list;
  });
</script>

<div class="fields">
  <label>People<input type="number" min="1" max="40" inputmode="numeric" bind:value={basics.people} /></label>
  <label>Budget, ₹<input type="number" min="0" step="500" inputmode="numeric" bind:value={basics.budget} /></label>
  <label>Leaving on<input type="date" min={isoToday()} bind:value={basics.start} /></label>
  <label class="tick"><input type="checkbox" bind:checked={own} />Start from my city</label>
  {#if own}<label>My city<select bind:value={basics.from}>{#each cities as c}<option value={c.id}>{c.name}</option>{/each}</select></label>{/if}
</div>

<div class="hall">
  <ul class="display">
    {#each rows as r (r.id)}
      <li class:on={r.id === at}>
        <a href={wishLink(r.wish)} onmouseenter={() => (at = r.id)} onfocus={() => (at = r.id)}>
          <b>{r.name}</b>
          <span class="line">{r.line}</span>
          <span class="route">{r.start.name}, {r.days} days</span>
          <span class="cost"><i class={r.light}></i>{rupees(r.total)}</span>
        </a>
      </li>
    {/each}
  </ul>
  <div class="map"><IndiaMap {dots} {route} label="Route of {row.name}" /></div>
</div>

<style>
  .fields { display: flex; flex-wrap: wrap; gap: 0.9rem 1.2rem; align-items: end; margin-bottom: 1.4rem; }
  label { display: grid; gap: 0.2rem; font-weight: 600; font-size: var(--size-small); width: 10rem; }
  .tick { display: flex; align-items: center; gap: 0.6rem; min-height: 44px; width: auto; }
  .tick input { width: 22px; height: 22px; }
  input:not([type='checkbox']), select { width: 100%; min-height: 44px; padding: 0.3rem 0.6rem; border: 0; border-bottom: 2px solid var(--ink); border-radius: 4px 4px 0 0; background: #fff; font-size: var(--size-body); }
  .hall { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 25rem); gap: 2rem; align-items: start; }
  .display { list-style: none; margin: 0; padding: 0.4rem 0; background: var(--led-back); color: var(--led); border-radius: 6px; box-shadow: 0 0 0 7px #2b3345; }
  li + li { border-top: 1px solid #3b2f14; }
  a { display: grid; grid-template-columns: 1fr 11rem 7.5rem; gap: 0 1.2rem; align-items: center; padding: 0.75rem 1.2rem; text-decoration: none; }
  li.on a { background: #2b210c; }
  a:focus-visible { outline-color: var(--led); outline-offset: -4px; }
  b { font-size: 1.3rem; font-weight: 700; line-height: 1.25; }
  a:hover b { text-decoration: underline; text-underline-offset: 0.2em; }
  .line { grid-row: 2; color: #e8c98c; font-size: var(--size-small); }
  .route { grid-row: 1 / 3; grid-column: 2; }
  .cost { grid-row: 1 / 3; grid-column: 3; display: flex; align-items: center; justify-content: flex-end; gap: 0.7rem; font-weight: 700; font-size: 1.15rem; font-variant-numeric: tabular-nums; }
  i { width: 13px; height: 13px; border-radius: 50%; background: var(--go); }
  i.caution { background: var(--caution); }
  i.stop { background: #ff4b35; }
  .map { position: sticky; top: 1rem; }
  @media (max-width: 860px) {
    .hall { grid-template-columns: minmax(0, 1fr); margin-inline: 7px; }
    .map { display: none; }
    label { width: calc(50% - 0.6rem); }
    a { grid-template-columns: 1fr auto; padding-inline: 0.9rem; }
    .route { grid-row: 3; grid-column: 1; }
    .line { grid-column: 1 / 3; }
    .cost { grid-row: 1; grid-column: 2; }
  }
</style>
