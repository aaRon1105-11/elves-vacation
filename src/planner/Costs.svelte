<!-- The expense estimate: a railway signal for the budget, and each line with how we got it. -->
<script lang="ts">
  import { to } from '../lib/link';
  import Signal from '../art/Signal.svelte';
  import { rupees, type Estimate } from '../lib/estimate';
  import { isoToday, STYLES, TRAVELS } from '../lib/show';
  import type { Trip } from '../lib/types';
  let { trip = $bindable(), est, light }: { trip: Trip; est: Estimate; light: 'go' | 'caution' | 'stop' } = $props();
  const left = $derived(trip.budget - est.total);
  const most = $derived(Math.max(1, ...est.lines.map((l) => l.amount)));
  const set = (id: string, v: string) => { if (v === '') delete trip.own[id]; else trip.own[id] = Math.max(0, Number(v)); };
  const people = (v: string) => { trip.people = Math.min(40, Math.max(1, Math.round(Number(v)) || 1)); };
</script>

<section class="costs" id="costs" aria-label="Expenses">
  <div class="head">
    <div class="post"><Signal state={light} post={40} /></div>
    <div aria-live="polite">
      <h2>{rupees(est.total)}</h2>
      <p>for {trip.people}, or {rupees(est.perPerson)} each</p>
      {#if trip.budget}<p class="left"><b>{left >= 0 ? `${rupees(left)} left` : `${rupees(-left)} over`}</b> from {rupees(trip.budget)}</p>{/if}
    </div>
  </div>
  <ul>
    {#each est.lines as l (l.id)}
      <li><details>
        <summary><span class="label">{l.label}{l.own ? ' (your figure)' : ''}</span><b>{rupees(l.amount)}</b><i style="width: {(l.amount / most) * 100}%"></i></summary>
        <div class="how">
          {#each l.how as h}<p>{h}</p>{/each}
          <label>Know better? Type your own, ₹<input type="number" min="0" inputmode="numeric" placeholder={String(l.ours)} value={l.own ? l.amount : ''} onchange={(e) => set(l.id, e.currentTarget.value)} /></label>
        </div>
      </details></li>
    {/each}
  </ul>
  <p class="src"><a href={to('/plan#prices')}>Where these prices come from</a></p>

  <details class="change">
    <summary>Change dates, people or budget</summary>
    <div class="fields">
      <label>Budget, ₹<input type="number" min="0" step="500" inputmode="numeric" value={trip.budget} onchange={(e) => (trip.budget = Math.max(0, Number(e.currentTarget.value)))} /></label>
      <label>People<input type="number" min="1" max="40" inputmode="numeric" value={trip.people} onchange={(e) => people(e.currentTarget.value)} /></label>
      <label>Leaving on<input type="date" min={isoToday()} value={trip.start} onchange={(e) => { if (e.currentTarget.value) trip.start = e.currentTarget.value; }} /></label>
      <label>Rooms and food<select bind:value={trip.style}>{#each STYLES as [v, t]}<option value={v}>{t}</option>{/each}</select></label>
      <label>Long journeys by<select bind:value={trip.travel}>{#each TRAVELS as [v, t]}<option value={v}>{t}</option>{/each}</select></label>
      <label class="tick"><input type="checkbox" bind:checked={trip.goHome} />Count the way home</label>
    </div>
  </details>
</section>

<style>
  .costs { display: grid; gap: 1rem; scroll-margin-top: 13rem; }
  .head { display: flex; gap: 1.1rem; align-items: center; }
  .post { width: 58px; flex: none; }
  .post > :global(svg) { width: 100%; height: auto; }
  h2 { font-size: 2.4rem; font-variant-numeric: tabular-nums; }
  ul { list-style: none; margin: 0; padding: 0; border-top: 1px solid #b9c4c0; }
  li { border-bottom: 1px solid #b9c4c0; }
  summary { cursor: pointer; }
  li summary { position: relative; display: flex; justify-content: space-between; gap: 1rem; padding: 0.7rem 0.2rem 0.85rem; min-height: 48px; }
  li summary::-webkit-details-marker { display: none; }
  li summary:hover .label { text-decoration: underline; }
  li summary b { font-variant-numeric: tabular-nums; }
  li summary i { position: absolute; left: 0; bottom: 0; height: 5px; background: var(--coach); transition: width 0.4s; }
  .how { padding: 0.6rem 0.2rem 0.9rem; display: grid; gap: 0.5rem; font-size: var(--size-small); }
  label { display: grid; gap: 0.2rem; font-weight: 600; font-size: var(--size-small); align-content: end; }
  input:not([type='checkbox']), select { width: 100%; min-height: 44px; padding: 0.3rem 0.6rem; border: 0; border-bottom: 2px solid var(--ink); border-radius: 4px 4px 0 0; background: #eef5f1; font-size: var(--size-body); }
  .change summary { font-weight: 650; padding: 0.6rem 0; }
  .fields { display: grid; grid-template-columns: 1fr 1fr; gap: 0.9rem 1rem; padding-top: 0.4rem; }
  .tick { display: flex; align-items: center; gap: 0.6rem; }
  .tick input { width: 22px; height: 22px; }
  .src a { display: inline-block; padding: 0.4rem 0; }
  @media (prefers-reduced-motion: reduce) { li summary i { transition: none; } }
</style>
