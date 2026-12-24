<!-- Two ways in: by cost, or by destination. Both share one form and one map. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import IndiaMap, { type Dot } from './IndiaMap.svelte';
  import { cities, known, places } from '../lib/data';
  import { estimate, node, rupees, signal } from '../lib/estimate';
  import { bestOrder, distance } from '../lib/geo';
  import { ready } from '../lib/ready';
  import { hours, isoToday, keepBasics, plainBasics, savedBasics, STYLES, TRAVELS, wishLink } from '../lib/show';
  import { journeyBetween } from '../lib/travel';
  import { makeTrip, type Wish } from '../lib/trip';
  import type { Point } from '../lib/types';

  let mode = $state<'cost' | 'destination'>('cost');
  let basics = $state(plainBasics());
  let most = $state(8);
  let open = $state<string | null>(null);
  let stays = $state<{ place: string; nights: number }[]>([]);
  let find = $state('');
  let where = $state('');
  let loaded = $state(false);

  const readHash = () => {
    const h = location.hash.slice(1);
    if (h === 'cost' || h === 'destination') mode = h;
  };
  onMount(() => {
    basics = savedBasics();
    readHash();
    loaded = true;
    const heard = () => { const b = savedBasics(); if (JSON.stringify(b) !== JSON.stringify($state.snapshot(basics))) basics = b; };
    addEventListener('hashchange', readHash);
    addEventListener('elves:basics', heard);
    return () => { removeEventListener('hashchange', readHash); removeEventListener('elves:basics', heard); };
  });
  $effect(() => { if (loaded) keepBasics($state.snapshot(basics)); });

  const starts = [...cities, ...places.filter((p) => !known.cities.has(p.id))].sort((a, b) => a.name.localeCompare(b.name));
  const home = $derived(node(basics.from, known)!);
  const people = $derived(Math.min(40, Math.max(1, Math.round(basics.people) || 1)));
  const budget = $derived(Math.max(0, basics.budget || 0));
  const start = $derived(basics.start || isoToday(14));

  function wishFor(list: { place: string; nights: number }[], name?: string): Wish {
    return { ...$state.snapshot(basics), people, budget, start, name, stays: $state.snapshot(list), fill: true };
  }
  const costOf = (w: Wish) => { const t = makeTrip(w, known); return { total: estimate(t, known).total, days: t.days.length }; };

  // By cost: each ready-made trip and each single place, cheapest first.
  const options = $derived.by(() => {
    if (mode !== 'cost') return [];
    const single = places.filter((p) => p.id !== basics.from && !ready.some((r) => r.stays.length === 1 && r.stays[0].place === p.id))
      .map((p) => ({ id: p.id, name: p.name, line: `Two nights in ${p.name}, ${p.state}.`, stays: [{ place: p.id, nights: 2 }] }));
    return [...ready, ...single].map((o) => {
      const wish = wishFor(o.stays, 'from' in o ? o.name : undefined);
      const c = costOf(wish);
      return { ...o, ...c, wish, light: signal(c.total, budget) };
    }).filter((o) => o.days <= most).sort((a, b) => a.total - b.total);
  });
  const fits = $derived(options.filter((o) => o.light !== 'stop'));
  const nearly = $derived(options.filter((o) => o.light === 'stop').slice(0, fits.length ? 3 : 6));
  const shown = $derived([...fits, ...nearly]);
  const picked = $derived(shown.find((o) => o.id === open) ?? shown[0]);

  // By destination: nearest first from where you are.
  const nearby = $derived(places.filter((p) => p.id !== basics.from).map((p) => {
    const steps = journeyBetween(home, p, { ...basics, people }, known.rates);
    return { p, km: distance(home, p), minutes: steps.reduce((a, s) => a + s.minutes, 0), fare: steps.reduce((a, s) => a + s.cost, 0) / people };
  }).sort((a, b) => a.minutes - b.minutes));
  const listed = $derived(nearby.filter(({ p }) => `${p.name} ${p.state} ${p.hindi}`.toLowerCase().includes(find.trim().toLowerCase())));
  const mine = $derived(stays.length ? costOf(wishFor(stays)) : null);

  function toggle(id: string) {
    if (mode === 'cost') { mode = 'destination'; stays = []; }
    stays = stays.some((s) => s.place === id) ? stays.filter((s) => s.place !== id) : [...stays, { place: id, nights: 2 }];
  }
  function shortest() {
    const order = bestOrder(home, stays.map((s) => known.places.get(s.place)!), basics.goHome).map((p) => p.id);
    stays = order.map((id) => stays.find((s) => s.place === id)!);
  }
  function locate() {
    where = 'Finding you.';
    if (!navigator.geolocation) { where = 'This browser cannot share a location. Pick your city from the list.'; return; }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const me = { lat: coords.latitude, lon: coords.longitude };
        const near = [...starts].sort((a, b) => distance(me, a) - distance(me, b))[0];
        basics.from = near.id;
        where = `Nearest city on our list: ${near.name}.`;
      },
      () => { where = 'Location is turned off. Pick your city from the list.'; },
      { timeout: 10000 },
    );
  }

  const active = $derived(mode === 'cost' ? (picked?.stays ?? []) : stays);
  const routePts = $derived.by<Point[]>(() => {
    const pts = active.map((s) => known.places.get(s.place)!);
    if (!pts.length) return [];
    return basics.from === pts[0].id ? pts : [home, ...pts];
  });
  const others = $derived(mode === 'cost' ? ready.filter((r) => r.id !== picked?.id && r.stays.length > 1).map((r) => r.stays.map((s) => known.places.get(s.place) as Point)) : []);
  const dots = $derived.by<Dot[]>(() => {
    const list: Dot[] = places.map((p) => {
      const at = active.findIndex((s) => s.place === p.id);
      const best = options.find((o) => o.stays.some((s) => s.place === p.id));
      return { id: p.id, name: p.name, lat: p.lat, lon: p.lon, order: at < 0 ? undefined : at + 1, tone: mode === 'cost' ? (best?.light ?? 'stop') : undefined };
    });
    if (!known.places.has(home.id)) list.push({ id: home.id, name: home.name, lat: home.lat, lon: home.lon, faint: true });
    return list;
  });
  function pick(id: string) {
    if (!known.places.has(id)) return;
    if (mode === 'cost') {
      const o = shown.find((x) => x.stays.some((s) => s.place === id));
      if (o) { open = o.id; return; }
    }
    toggle(id);
  }
</script>

<div class="finder">
  <span id="cost"></span><span id="destination"></span>
  <div class="counters" role="radiogroup" aria-label="How do you want to plan?">
    <label class:on={mode === 'cost'}><input type="radio" name="mode" value="cost" bind:group={mode} /><strong>By cost</strong><span>What fits my budget?</span></label>
    <label class:on={mode === 'destination'}><input type="radio" name="mode" value="destination" bind:group={mode} /><strong>By destination</strong><span>I know where I want to go</span></label>
  </div>

  <div class="desk">
    <div class="form">
      <div class="fields">
        <label class="wide">Starting from
          <span class="row">
            <select bind:value={basics.from}>{#each starts as c}<option value={c.id}>{c.name}</option>{/each}</select>
            <button type="button" class="text" onclick={locate}>Use my location</button>
          </span>
        </label>
        {#if where}<p class="where" role="status">{where}</p>{/if}
        <label>Budget for everyone, ₹<input type="number" min="0" step="500" inputmode="numeric" bind:value={basics.budget} /></label>
        <label>People<input type="number" min="1" max="40" inputmode="numeric" bind:value={basics.people} /></label>
        <label>Leaving on<input type="date" min={isoToday()} bind:value={basics.start} /></label>
        {#if mode === 'cost'}<label>Days, at most<input type="number" min="2" max="15" inputmode="numeric" bind:value={most} /></label>{/if}
        <label>Rooms and food<select bind:value={basics.style}>{#each STYLES as [v, t]}<option value={v}>{t}</option>{/each}</select></label>
        <label>Long journeys by<select bind:value={basics.travel}>{#each TRAVELS as [v, t]}<option value={v}>{t}</option>{/each}</select></label>
      </div>

      {#if mode === 'cost'}
        <p class="answer" aria-live="polite">
          {#if fits.length}{fits.length} {fits.length === 1 ? 'trip fits' : 'trips fit'} {rupees(budget)} for {people}, starting from {home.name}.
          {:else}Nothing fits {rupees(budget)} yet. These come closest.{/if}
        </p>
        <ul class="results">
          {#each shown as o (o.id)}
            <li class:open={picked?.id === o.id}>
              <button type="button" class="pick" aria-expanded={picked?.id === o.id} onclick={() => (open = o.id)}>
                <i class="lamp {o.light}"></i>
                <span class="what">{o.name}<small>{o.days} days{o.light === 'stop' ? `, ${rupees(o.total - budget)} over` : ''}</small></span>
                <b>{rupees(o.total)}</b>
              </button>
              {#if picked?.id === o.id}
                <div class="more"><p>{o.line}</p><a class="plate" href={wishLink(o.wish)}>Open this plan</a></div>
              {/if}
            </li>
          {/each}
        </ul>
      {:else}
        {#if stays.length}
          <ol class="stays">
            {#each stays as s, i (s.place)}
              <li>
                <span class="num">{i + 1}</span>
                <span class="what">{known.places.get(s.place)!.name}</span>
                <span class="step">
                  <button type="button" aria-label="One night less in {known.places.get(s.place)!.name}" disabled={s.nights < 2} onclick={() => (s.nights -= 1)}>−</button>
                  <span>{s.nights} {s.nights === 1 ? 'night' : 'nights'}</span>
                  <button type="button" aria-label="One night more in {known.places.get(s.place)!.name}" disabled={s.nights > 13} onclick={() => (s.nights += 1)}>+</button>
                </span>
                <button type="button" class="text" aria-label="Remove {known.places.get(s.place)!.name}" onclick={() => toggle(s.place)}>Remove</button>
              </li>
            {/each}
          </ol>
          {#if stays.length > 2}<button type="button" class="text" onclick={shortest}>Put them in the shortest order</button>{/if}
          <div class="sum">
            <i class="lamp {signal(mine!.total, budget)}"></i>
            <p><b>{rupees(mine!.total)}</b> for {people}, {mine!.days} days{mine!.total > budget ? `, ${rupees(mine!.total - budget)} over budget` : ''}</p>
            <a class="plate" href={wishLink(wishFor(stays))}>Make my plan</a>
          </div>
        {/if}
        <label class="search">Pick places here or on the map, nearest first<input type="search" placeholder="Search a place or state" bind:value={find} /></label>
        <ul class="places">
          {#each listed as { p, minutes, fare } (p.id)}
            {@const on = stays.some((s) => s.place === p.id)}
            <li><button type="button" class:on aria-pressed={on} onclick={() => toggle(p.id)}>
              <span class="sign"><span lang="hi">{p.hindi}</span>{p.name}</span>
              <span class="reach">{hours(minutes)}, {rupees(fare)} each way</span>
              <span class="act">{on ? 'Added' : 'Add'}</span>
            </button></li>
          {:else}<li class="none">No place on our list matches “{find}”. Try a state, such as Kerala.</li>{/each}
        </ul>
      {/if}
    </div>

    <div class="sheet">
      <IndiaMap {dots} route={routePts} {others} onpick={pick} label="Map of places. Choose one to see its trip." />
      {#if mode === 'cost'}
        <p class="key"><i class="lamp go"></i>Fits <i class="lamp caution"></i>Just fits <i class="lamp stop"></i>Over budget</p>
      {/if}
    </div>
  </div>
</div>

<style>
  .finder { max-width: var(--wide); margin-inline: auto; position: relative; }
  .finder > span { position: absolute; top: -1rem; }
  .counters { display: grid; grid-template-columns: 1fr 1fr; }
  .counters label { display: grid; padding: 0.9rem 1.25rem 0.8rem; background: var(--wall-deep); cursor: pointer; border-radius: 10px 10px 0 0; position: relative; }
  .counters label.on { background: var(--paper); }
  .counters strong { font: 400 var(--size-h3)/1.2 var(--display); }
  .counters input { position: absolute; opacity: 0; }
  .counters label:has(:focus-visible) { outline: 3px solid var(--ink); outline-offset: -5px; }
  .desk { display: grid; grid-template-columns: minmax(0, 27rem) minmax(0, 1fr); background: var(--paper); border-radius: 0 0 10px 10px; overflow: clip; }
  .form { padding: 1.4rem 1.25rem 1.6rem; display: grid; gap: 1.1rem; align-content: start; }
  .sheet { background: var(--wall); padding: 1.2rem; margin: 0 0.5rem 0.5rem 0; border-radius: 6px; position: sticky; top: 0; align-self: start; }
  .fields { display: grid; grid-template-columns: 1fr 1fr; gap: 0.9rem 1rem; }
  .wide, .where { grid-column: 1 / -1; }
  .fields label, .search { display: grid; gap: 0.2rem; font-weight: 600; font-size: var(--size-small); align-content: end; }
  input:not([type='radio']), select { width: 100%; min-height: 44px; padding: 0.3rem 0.6rem; border: 0; border-bottom: 2px solid var(--ink); border-radius: 4px 4px 0 0; background: #eef5f1; font-weight: 500; font-size: var(--size-body); }
  .row { display: flex; gap: 0.8rem; align-items: center; }
  .text { flex: none; min-height: 44px; padding: 0; border: 0; background: none; font-weight: 600; text-decoration: underline; text-underline-offset: 0.25em; justify-self: start; }
  .where { font-size: var(--size-small); }
  .lamp { flex: none; width: 16px; height: 16px; border-radius: 50%; box-shadow: 0 0 0 3px var(--ink); background: var(--go); display: inline-block; }
  .lamp.caution { background: var(--caution); }
  .lamp.stop { background: var(--stop); }
  .answer { font-weight: 600; }
  ul, ol { list-style: none; margin: 0; padding: 0; }
  .results, .places { max-height: 32rem; overflow: auto; border-block: 1px solid #b9c4c0; }
  .results li + li, .places li + li { border-top: 1px solid #dbe3df; }
  .results li.open { background: #fff4cf; }
  .pick { display: flex; align-items: center; gap: 0.9rem; width: 100%; min-height: 56px; padding: 0.5rem 0.7rem; border: 0; background: none; text-align: left; }
  .pick:hover, .places button:hover { background: #fff4cf; }
  .what { flex: 1; font-weight: 600; line-height: 1.25; }
  .what small { display: block; font-size: var(--size-small); font-weight: 400; }
  .pick b { font-variant-numeric: tabular-nums; }
  .more { display: grid; gap: 0.7rem; padding: 0 0.7rem 0.9rem 2.6rem; justify-items: start; }
  .stays li { display: flex; align-items: center; gap: 0.7rem; padding: 0.3rem 0; }
  .num { flex: none; display: grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; background: var(--red); color: #fff; font-weight: 700; }
  .step { display: flex; align-items: center; gap: 0.3rem; font-variant-numeric: tabular-nums; }
  .step button { width: 44px; height: 44px; border: 0; border-radius: 50%; background: #eef5f1; font-size: 1.3rem; line-height: 1; }
  .step button:disabled { opacity: 0.4; cursor: default; }
  .sum { display: flex; flex-wrap: wrap; align-items: center; gap: 0.7rem 0.9rem; background: #fff4cf; padding: 0.8rem; border-radius: 6px; }
  .sum p { flex: 1 1 12rem; }
  .places button { display: flex; align-items: center; gap: 0.8rem; width: 100%; min-height: 60px; padding: 0.4rem 0.5rem; border: 0; background: none; text-align: left; }
  .sign { flex: none; width: 8.6rem; padding: 0.25rem 0.5rem; background: var(--board); border-radius: 3px; font-weight: 700; line-height: 1.2; text-align: center; color: #111; }
  .sign span { display: block; font-size: 0.9rem; }
  .reach { flex: 1; font-size: var(--size-small); }
  .act { font-weight: 650; }
  .places .on .act { color: var(--leaf); }
  .none { padding: 1rem 0.5rem; }
  .key { display: flex; flex-wrap: wrap; align-items: center; gap: 0.7rem; font-size: var(--size-small); margin-top: 0.6rem; }
  .key .lamp:not(:first-child) { margin-left: 0.6rem; }
  @media (max-width: 860px) {
    .desk { grid-template-columns: minmax(0, 1fr); }
    .results, .places { max-height: none; }
    .sheet { position: static; margin: 0.4rem; padding: 0.6rem; order: -1; }
    .counters label { padding: 0.75rem 0.9rem; }
    .counters strong { font-size: 1.25rem; }
    .counters span { font-size: var(--size-small); line-height: 1.3; }
  }
</style>
