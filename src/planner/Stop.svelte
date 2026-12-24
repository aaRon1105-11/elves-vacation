<!-- One halt on the home journey: its board, and every way to get there from your city. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import Board from './Board.svelte';
  import Photo from './Photo.svelte';
  import Ways from './Ways.svelte';
  import { known } from '../lib/data';
  import { node } from '../lib/estimate';
  import { to } from '../lib/link';
  import { plainBasics, savedBasics, wishLink } from '../lib/show';
  import { usual, waysBetween, type By } from '../lib/travel';

  let { place: id, line, see = [] }: { place: string; line: string; see?: string[] } = $props();
  let basics = $state(plainBasics());
  let picked = $state<By | null>(null);
  onMount(() => {
    const load = () => { const b = savedBasics(); if (b.travel !== basics.travel) picked = null; basics = b; };
    load();
    addEventListener('elves:basics', load);
    return () => removeEventListener('elves:basics', load);
  });
  const place = $derived(known.places.get(id)!);
  const sights = $derived(see.map((s) => place.stops.find((x) => x.id === s)).filter((s) => !!s));
  const home = $derived(node(basics.from, known)!);
  const ways = $derived(waysBetween(home, place, basics, known.rates));
  const by = $derived(picked && ways.some((w) => w.by === picked) ? picked : usual(home, place, basics));
  const travel = $derived(by === 'bus' || by === 'cab' ? basics.travel : by);
</script>

<div class="top"><Board {place} /><p class="line">{line}</p></div>
{#if ways.length}
  <p class="from"><b>From {home.name}</b> <span class="for">{basics.people === 1 ? 'one person' : `${basics.people} people`}, one way</span> <a href={to('/plan#destination')}>Change</a></p>
  <Ways {ways} chosen={by} people={basics.people} onchoose={(b) => (picked = b)} />
{:else}<p class="from"><b>You are already here.</b></p>{/if}
<ul class="see" class:always={!ways.length}>
  {#each sights as s (s.id)}<li><Photo id={s.id} name="" small /><span>{s.name}</span></li>{/each}
</ul>
<a class="plate" href={wishLink({ ...basics, travel, stays: [{ place: id, nights: 2 }], fill: true })}>Plan two nights in {place.name}</a>

<style>
  .top { display: grid; gap: 0.8rem; }
  .line { font-weight: 550; }
  .for { display: none; }
  .see { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.6rem; margin: 0; padding: 0; list-style: none; }
  .see li { display: grid; gap: 0.25rem; align-content: start; font-size: 0.85rem; font-weight: 600; line-height: 1.25; }
  .from { display: flex; gap: 1rem; align-items: baseline; }
  .plate { justify-self: start; }
  /* Computer: the whole card fits beside the picture, so the steps wait for the plan. */
  @media (min-width: 1000px) {
    .top { grid-template-columns: auto minmax(0, 1fr); gap: 1.1rem; align-items: center; }
    .top > :global(.board) { min-width: 0; max-width: 15rem; padding-inline: 1.1rem; }
  }
  @media (min-width: 761px) {
    .for { display: inline; margin-left: -0.4rem; }
    .from a { margin-left: auto; }
    :global(.halt .ways button) { min-height: clamp(34px, 4.6svh, 44px); }
    :global(.halt .detail :is(ol, .note)) { display: none; }
    :global(.halt .detail) { padding-top: 0; }
  }
  @media (min-width: 761px) and (max-height: 879px) { .see:not(.always) { display: none; } }
</style>
