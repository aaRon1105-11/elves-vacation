<!-- One day: how you get there, the stops with the hops between them, and what else is nearby. -->
<script lang="ts">
  import Board from './Board.svelte';
  import Photo from './Photo.svelte';
  import Ways from './Ways.svelte';
  import { known, places } from '../lib/data';
  import { arrival, hopBack, hopsOf, node, price, rupees } from '../lib/estimate';
  import { HOP, hours } from '../lib/show';
  import { usual, waysBetween, type Step } from '../lib/travel';
  import { byTime, dateOf, itemFrom, showDate, uid } from '../lib/trip';
  import type { Trip } from '../lib/types';
  interface Props { trip: Trip; day: number; onmove: (from: number, item: string, to: number) => void; onremoveday: () => void }
  let { trip = $bindable(), day, onmove, onremoveday }: Props = $props();

  const d = $derived(trip.days[day]);
  const place = $derived(known.places.get(d.place)!);
  const from = $derived(node(day === 0 ? trip.from : trip.days[day - 1].place, known));
  const ways = $derived(from && from.id !== d.place ? waysBetween(from, place, trip, known.rates) : []);
  const steps = $derived(arrival(trip, day, known));
  const road = $derived(steps.reduce((n, s) => n + s.minutes, 0));
  const hops = $derived(hopsOf(d, trip, known));
  const back = $derived(hopBack(d, trip, known));
  const lastDay = $derived(day === trip.days.length - 1);
  const homeNode = $derived(node(trip.from, known)!);
  const homeWays = $derived(lastDay && trip.goHome && homeNode.id !== d.place ? waysBetween(place, homeNode, trip, known.rates) : []);
  const used = $derived(new Set(trip.days.flatMap((x) => x.items.map((i) => i.ref))));
  const more = $derived(place.stops.filter((s) => !used.has(s.id)));
  const winter = $derived([0, 11].includes(dateOf(trip, day).getUTCMonth()));
  const room = $derived(price(place, 'room', trip.style, known));
  let own = $state({ name: '', time: '15:00', cost: '' });

  const sort = () => { d.items = byTime(d.items); };
  const say = (s: Step) => `${HOP[s.mode]}, ${hours(s.minutes)}${s.cost ? `, ${rupees(s.cost)}` : ''}`;
  function addOwn(e: SubmitEvent) {
    e.preventDefault();
    if (!own.name.trim()) return;
    d.items = byTime([...d.items, { id: uid(), name: own.name.trim(), time: own.time, minutes: 60, cost: own.cost === '' ? null : Math.max(0, Number(own.cost)) }]);
    own = { name: '', time: '15:00', cost: '' };
  }
</script>

<section class="day" aria-label="Day {day + 1}">
  <div class="top">
    <Board {place} />
    <div class="facts">
      <h2>{showDate(dateOf(trip, day), true)}</h2>
      {#if winter && place.season.lateDecember}<p>{place.season.lateDecember}</p>{/if}
      <div class="row">
        <label>Place<select value={d.place} onchange={(e) => { d.place = e.currentTarget.value; d.items = []; d.by = undefined; }}>{#each places as p}<option value={p.id}>{p.name}</option>{/each}</select></label>
        {#if trip.days.length > 1}<button type="button" class="text" onclick={onremoveday}>Remove this day</button>{/if}
      </div>
    </div>
  </div>

  {#if ways.length && from}
    <h3>From {from.name}</h3>
    {#if day === 0 && road > 8 * 60}<p>It takes about {hours(road)}, so you set off before this day begins.</p>{/if}
    <Ways {ways} chosen={d.by ?? usual(from, place, trip)} people={trip.people} date={showDate(dateOf(trip, day))} onchoose={(by) => (d.by = by)} />
  {/if}

  <h3>The day</h3>
  {#if d.items.length}
    <ol class="stops">
      {#each d.items as item, i (item.id)}
        {@const stop = place.stops.find((s) => s.id === item.ref)}
        {#if hops[i]}<li class="hop">{say(hops[i]!)}</li>{/if}
        <li class="stop" draggable="true" ondragstart={(e) => e.dataTransfer?.setData('text/plain', item.id)}>
          <input type="time" aria-label="Time for {item.name}" value={item.time} onchange={(e) => { if (e.currentTarget.value) { item.time = e.currentTarget.value; sort(); } }} />
          <div class="photo"><Photo id={item.ref} name={item.name} /></div>
          <div class="body">
            <b>{item.name}</b>
            {#if stop}<p>{stop.note}</p>{/if}
            <p class="meta">
              {hours(item.minutes)}, {item.cost === null ? 'price not confirmed' : item.cost === 0 ? 'free' : `${rupees(item.cost)} each`}
              {#if stop?.closed}<span>Closed {stop.closed}</span>{/if}
            </p>
            {#if item.cost === null}<label class="ask">Know the price? ₹<input type="number" min="0" inputmode="numeric" aria-label="Price of {item.name} for one person" onchange={(e) => { if (e.currentTarget.value !== '') item.cost = Math.max(0, Number(e.currentTarget.value)); }} /></label>{/if}
          </div>
          <div class="tools">
            {#if trip.days.length > 1}
              <select aria-label="Move {item.name} to another day" value="" onchange={(e) => { const to = e.currentTarget.value; e.currentTarget.value = ''; if (to !== '') onmove(day, item.id, Number(to)); }}>
                <option value="">Move</option>
                {#each trip.days as _, n}{#if n !== day}<option value={n}>Day {n + 1}</option>{/if}{/each}
              </select>
            {/if}
            <button type="button" class="text" aria-label="Remove {item.name}" onclick={() => (d.items = d.items.filter((x) => x.id !== item.id))}>Remove</button>
          </div>
        </li>
      {/each}
      {#if back}<li class="hop">{say(back)}, back to town</li>{/if}
    </ol>
  {:else}<p>Nothing planned yet. Add a stop from the list below, or type your own.</p>{/if}

  {#if homeWays.length}
    <h3>Home to {homeNode.name}</h3>
    <Ways ways={homeWays} chosen={trip.homeBy ?? usual(place, homeNode, trip)} people={trip.people} date={showDate(dateOf(trip, day))} onchoose={(by) => (trip.homeBy = by)} />
  {:else if !lastDay}
    <p class="night">Sleep in {known.places.get(trip.days[day + 1].place)?.name === place.name ? place.name : `${place.name}, or on the way`}. A room for two is about {rupees(room.value)}{room.average ? ', the average of our places' : ''}.</p>
  {/if}

  {#if more.length}
    <h3>More in {place.name}</h3>
    <ul class="more">
      {#each more as s (s.id)}
        <li>
          <Photo id={s.id} name={s.name} />
          <div class="words"><b>{s.name}</b><p>{s.note}</p></div>
          <div class="take">
            <span>{s.cost === null ? '' : s.cost === 0 ? 'Free' : `${rupees(s.cost)} each`}</span>
            <button type="button" class="add" aria-label="Add {s.name}" onclick={() => (d.items = byTime([...d.items, itemFrom(s)]))}>Add</button>
          </div>
        </li>
      {/each}
    </ul>
  {/if}

  <form onsubmit={addOwn}>
    <h3>Add your own stop</h3>
    <div class="own">
      <label class="wide">What<input required maxlength="80" placeholder="Lunch with cousins" bind:value={own.name} /></label>
      <label>Time<input type="time" required bind:value={own.time} /></label>
      <label>₹ each<input type="number" min="0" inputmode="numeric" bind:value={own.cost} /></label>
      <button class="plate">Add stop</button>
    </div>
  </form>
</section>

<style>
  .day { display: grid; gap: 0.9rem; align-content: start; }
  h3 { margin-top: 0.9rem; }
  .top { display: flex; flex-wrap: wrap; gap: 1rem 1.6rem; align-items: center; }
  .facts { display: grid; gap: 0.4rem; flex: 1 1 16rem; }
  h2 { font-size: 1.7rem; }
  .row { display: flex; flex-wrap: wrap; gap: 0.5rem 1.2rem; align-items: end; }
  label { font-weight: 600; font-size: var(--size-small); display: grid; gap: 0.15rem; }
  input, select { min-height: 44px; padding: 0.3rem 0.6rem; border: 0; border-bottom: 2px solid var(--ink); border-radius: 4px 4px 0 0; background: #eef5f1; font-size: var(--size-body); min-width: 0; }
  .text { min-height: 44px; padding: 0; border: 0; background: none; font-weight: 600; text-decoration: underline; text-underline-offset: 0.25em; }
  ol, ul { list-style: none; margin: 0; padding: 0; }
  .stop { display: grid; grid-template-columns: 7.2rem 13.5rem minmax(0, 1fr) auto; gap: 0.4rem 1.1rem; align-items: start; padding: 0.7rem 0; cursor: grab; }
  .photo:empty { display: none; }
  .stop > input { background: none; border: 0; padding-left: 0; font-weight: 700; font-variant-numeric: tabular-nums; }
  .body { padding-top: 0.5rem; }
  .body b { font-size: 1.15rem; line-height: 1.25; }
  .body p { font-size: var(--size-small); }
  .meta { font-weight: 600; }
  .meta span { margin-left: 0.8rem; font-weight: 400; }
  .ask { display: flex; align-items: center; gap: 0.4rem; }
  .ask input { width: 6rem; min-height: 40px; }
  .tools { display: flex; gap: 0.8rem; align-items: center; }
  .tools select { background: none; border: 0; font-weight: 600; font-size: var(--size-small); width: 5.4rem; }
  .hop { position: relative; margin-left: 8.2rem; padding: 0.25rem 0 0.25rem 1.1rem; font-size: var(--size-small); }
  /* The hop is drawn as a piece of railway line. */
  .hop::before { content: ''; position: absolute; left: 0; top: -0.3rem; bottom: -0.3rem; width: 5px; background: repeating-linear-gradient(var(--ink) 0 6px, #fff 6px 12px); box-shadow: 0 0 0 1px var(--ink); }
  .night { background: var(--wall); padding: 0.7rem 0.9rem; border-radius: 6px; max-width: none; }
  .more { display: grid; grid-template-columns: repeat(auto-fill, minmax(14.5rem, 1fr)); gap: 1.4rem 1.1rem; }
  .more li { display: grid; grid-template-rows: auto 1fr auto; gap: 0.5rem; }
  .more .words b { font-size: 1.1rem; line-height: 1.25; }
  .more p { font-size: var(--size-small); }
  .take { display: flex; align-items: center; justify-content: space-between; gap: 1rem; font-weight: 600; }
  .add { min-height: 44px; min-width: 4rem; border: 0; border-radius: 6px; background: var(--board); color: #111; font-weight: 700; }
  .add:hover { background: #ffd755; }
  form { display: grid; gap: 0.6rem; }
  .own { display: flex; flex-wrap: wrap; gap: 0.8rem; align-items: end; }
  .own .wide { flex: 1 1 13rem; }
  .own label:not(.wide) { width: 7.5rem; }
  @media (max-width: 760px) {
    .stop { grid-template-columns: 6.6rem minmax(0, 1fr); }
    .stop > input { font-size: 1.15rem; }
    .stop .photo { grid-column: 1 / -1; grid-row: 1; }
    .stop .body { grid-column: 1 / -1; padding-top: 0; }
    .stop .tools { grid-column: 2; grid-row: 2; justify-self: end; }
    .hop { margin-left: 1.2rem; }
    .more { grid-template-columns: minmax(0, 1fr); }
    .more li { grid-template-columns: 8.4rem minmax(0, 1fr); grid-template-rows: auto auto; gap: 0.3rem 0.9rem; align-items: start; }
    .more .take { grid-column: 2; }
  }
</style>
