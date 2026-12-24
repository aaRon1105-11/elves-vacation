<!-- The plan page. Opens a new wish (#new=), a shared trip (#trip=) or a saved one (#my=); otherwise the two ways in. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import Coaches from './Coaches.svelte';
  import Costs from './Costs.svelte';
  import DayView from './DayView.svelte';
  import Finder from './Finder.svelte';
  import IndiaMap, { type Dot } from './IndiaMap.svelte';
  import Ticket from './Ticket.svelte';
  import { known } from '../lib/data';
  import { to } from '../lib/link';
  import { estimate, node, rupees, signal } from '../lib/estimate';
  import { notices } from '../lib/notices';
  import { decodeTrip, encodeTrip, removeTrip, savedTrips, saveTrip } from '../lib/share';
  import { readWish } from '../lib/show';
  import { byTime, dateOf, makeTrip, showDate, uid } from '../lib/trip';
  import type { Point, Trip } from '../lib/types';

  let trip = $state<Trip | null>(null);
  let day = $state(0);
  let saved = $state<Trip[]>([]);
  let message = $state('');
  let ready = $state(false);

  const usable = (t: Trip | null | undefined): t is Trip => !!t && t.days.length > 0 && !!node(t.from, known) && t.days.every((d) => known.places.has(d.place));
  async function open() {
    const [kind, value = ''] = location.hash.slice(1).split(/=(.*)/s);
    message = '';
    let next: Trip | null | undefined = null;
    if (kind === 'new') { const w = readWish(value); next = w && makeTrip(w, known); }
    if (kind === 'trip') next = await decodeTrip(value);
    if (kind === 'my') next = savedTrips().find((t) => t.id === value);
    if (usable(next)) {
      trip = next;
      day = 0;
      if (kind !== 'my') history.replaceState(null, '', `#my=${next.id}`);
      saveTrip(next);
      scrollTo({ top: 0, behavior: 'instant' });
    } else {
      trip = null;
      saved = savedTrips().filter(usable);
      if (['new', 'trip', 'my'].includes(kind)) message = 'That link does not hold a trip we can open. Start a new one here.';
    }
    ready = true;
  }
  onMount(() => {
    open();
    addEventListener('hashchange', open);
    return () => removeEventListener('hashchange', open);
  });

  const est = $derived(trip ? estimate(trip, known) : null);
  const light = $derived(trip && est ? signal(est.total, trip.budget) : 'go');
  const news = $derived(trip && est ? notices(trip, est, known) : []);
  $effect(() => { if (trip && !saveTrip($state.snapshot(trip))) message = 'This browser will not save trips. Use Share to keep a link to it.'; });

  const visited = $derived(trip ? trip.days.map((d) => d.place).filter((id, i, a) => id !== a[i - 1]) : []);
  const route = $derived.by<Point[]>(() => {
    if (!trip) return [];
    const home = node(trip.from, known)!;
    const pts: Point[] = visited.map((id) => known.places.get(id)!);
    return [...(trip.from === visited[0] ? [] : [home]), ...pts, ...(trip.goHome && trip.from !== visited.at(-1) ? [home] : [])];
  });
  const dots = $derived.by<Dot[]>(() => {
    if (!trip) return [];
    const list: Dot[] = [...new Set(visited)].map((id, i) => { const p = known.places.get(id)!; return { id, name: p.name, lat: p.lat, lon: p.lon, order: i + 1 }; });
    const home = node(trip.from, known)!;
    if (!visited.includes(home.id)) list.push({ id: home.id, name: home.name, lat: home.lat, lon: home.lon });
    return list;
  });

  function move(from: number, id: string, to: number) {
    if (!trip || from === to) return;
    const item = trip.days[from].items.find((x) => x.id === id);
    if (!item) return;
    trip.days[from].items = trip.days[from].items.filter((x) => x.id !== id);
    trip.days[to].items = byTime([...trip.days[to].items, item]);
    message = `${item.name} moved to day ${to + 1}.`;
  }
  const drop = (to: number, id: string) => { const from = trip!.days.findIndex((d) => d.items.some((x) => x.id === id)); if (from >= 0) move(from, id, to); };
  function addDay() {
    if (!trip || trip.days.length >= 60) return;
    trip.days.push({ id: uid(), place: trip.days.at(-1)!.place, items: [] });
    day = trip.days.length - 1;
  }
  function removeDay() {
    if (!trip || trip.days.length < 2) return;
    trip.days.splice(day, 1);
    day = Math.min(day, trip.days.length - 1);
  }
  async function share() {
    if (!trip) return;
    const url = `${location.origin}${to('/plan')}#trip=${await encodeTrip($state.snapshot(trip))}`;
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: trip.name, url });
      else { await navigator.clipboard.writeText(url); message = 'Link copied. Anyone who opens it gets their own copy of this plan.'; }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') message = 'Could not copy the link. Try again.';
    }
  }
  function forget(id: string) { removeTrip(id); saved = saved.filter((t) => t.id !== id); }
</script>

{#if trip && est}
  <div class="planner">
    <div class="title">
      <label><span class="visually-hidden">Name of the trip</span><input maxlength="60" bind:value={trip.name} /></label>
      <div class="acts">
        <button type="button" class="plate" onclick={share}>Share</button>
        <button type="button" class="plate quiet" onclick={() => print()}>Print ticket</button>
        <a class="plate quiet" href={to('/plan#all')}>All trips</a>
      </div>
    </div>
    <Coaches {trip} {est} {day} {light} onday={(i) => (day = i)} ondropstop={drop} onadd={addDay} />
    {#if news.length}
      <div class="notice" role="status">
        <b lang="hi">यात्रीगण कृपया ध्यान दें</b>
        <ul>{#each news.slice(0, 4) as n}<li>{#if n.day !== undefined && n.day !== day}<button type="button" onclick={() => (day = n.day!)}>{n.text}</button>{:else}{n.text}{/if}</li>{/each}</ul>
      </div>
    {/if}
    {#if message}<p class="message" role="status">{message}</p>{/if}
    <div class="desk">
      <div class="paper"><DayView bind:trip={trip as Trip} {day} onmove={move} onremoveday={removeDay} /></div>
      <div class="side">
        <div class="paper"><Costs bind:trip={trip as Trip} {est} {light} /></div>
        <IndiaMap {dots} {route} label="Map of your route" />
      </div>
    </div>
  </div>
  <Ticket {trip} {est} />
{:else if ready}
  <div class="start">
    <h1>Plan a trip</h1>
    {#if message}<p class="message" role="status">{message}</p>{/if}
    {#if saved.length}
      <section class="saved">
        <h2>Your trips on this device</h2>
        <ul>{#each saved as t (t.id)}
          <li><a href={to(`/plan#my=${t.id}`)}>{t.name}</a><span>{showDate(dateOf(t, 0))}, {t.days.length} days, {rupees(estimate(t, known).total)}</span><button type="button" aria-label="Delete {t.name}" onclick={() => forget(t.id)}>Delete</button></li>
        {/each}</ul>
      </section>
    {/if}
    <Finder />
  </div>
{/if}

<style>
  .planner { padding-bottom: 4rem; }
  .title { display: flex; flex-wrap: wrap; gap: 0.6rem 1.5rem; align-items: center; justify-content: space-between; padding: 0.4rem var(--gutter) 1rem; }
  .title label { flex: 1 1 18rem; }
  .title input { width: 100%; border: 0; border-bottom: 2px dashed transparent; background: none; font: 400 var(--size-h2)/1.25 var(--display); padding: 0; text-overflow: ellipsis; }
  .title input:hover, .title input:focus { border-color: var(--ink); }
  .acts { display: flex; flex-wrap: wrap; gap: 0.6rem; }
  .notice { background: var(--led-back); color: var(--led); padding: 0.4rem var(--gutter) 1rem; display: grid; gap: 0.3rem; border-top: 1px solid #4a3a16; }
  .notice b { font-size: 1.15rem; }
  .notice ul { margin: 0; padding: 0; list-style: none; }
  .notice button { min-height: 32px; padding: 0; border: 0; background: none; color: inherit; text-align: left; text-decoration: underline; text-underline-offset: 0.2em; }
  .message { margin: 0.8rem var(--gutter); font-weight: 600; }
  .desk { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 25rem); gap: 1.4rem; padding: 1.4rem var(--gutter) 0; max-width: 90rem; margin-inline: auto; align-items: start; }
  .paper { background: var(--paper); border-radius: 8px; padding: 1.4rem; }
  .side { display: grid; gap: 1.4rem; }
  .start { padding: 1rem clamp(0.6rem, 4vw, 3.5rem) 4rem; }
  .start h1, .saved, .start .message { max-width: var(--wide); margin: 0 auto 1.4rem; }
  .saved h2 { font-size: var(--size-h3); }
  .saved ul { list-style: none; margin: 0.5rem 0 0; padding: 0; }
  .saved li { display: flex; flex-wrap: wrap; align-items: center; gap: 0 1.2rem; padding: 0.3rem 0; border-top: 1px solid #a9c5b9; }
  .saved a { font-weight: 700; padding: 0.6rem 0; }
  .saved button { margin-left: auto; min-height: 44px; border: 0; background: none; text-decoration: underline; }
  @media (max-width: 760px) {
    .desk { grid-template-columns: minmax(0, 1fr); padding: 0.6rem 0.6rem 0; }
    .paper { padding: 1.1rem 0.9rem; }
    .title { padding-bottom: 0.7rem; }
    .title input { font-size: 1.6rem; }
    .acts .plate { padding: 0.5rem 0.85rem; min-height: 44px; }
  }
  @media print { .planner { display: none; } }
</style>
