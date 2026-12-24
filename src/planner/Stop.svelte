<!-- One halt on the home journey: its board, and every way to get there from your city. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import Board from './Board.svelte';
  import Ways from './Ways.svelte';
  import { known } from '../lib/data';
  import { node } from '../lib/estimate';
  import { to } from '../lib/link';
  import { plainBasics, savedBasics, wishLink } from '../lib/show';
  import { usual, waysBetween, type By } from '../lib/travel';

  let { place: id, line }: { place: string; line: string } = $props();
  let basics = $state(plainBasics());
  let picked = $state<By | null>(null);
  onMount(() => {
    const load = () => { const b = savedBasics(); if (b.travel !== basics.travel) picked = null; basics = b; };
    load();
    addEventListener('elves:basics', load);
    return () => removeEventListener('elves:basics', load);
  });
  const place = $derived(known.places.get(id)!);
  const home = $derived(node(basics.from, known)!);
  const ways = $derived(waysBetween(home, place, basics, known.rates));
  const by = $derived(picked && ways.some((w) => w.by === picked) ? picked : usual(home, place, basics));
  const travel = $derived(by === 'bus' || by === 'cab' ? basics.travel : by);
</script>

<Board {place} />
<p class="line">{line}</p>
{#if ways.length}
  <p class="from"><b>From {home.name}</b> <a href={to('/plan#destination')}>Change</a></p>
  <Ways {ways} chosen={by} people={basics.people} onchoose={(b) => (picked = b)} />
{:else}<p class="from"><b>You are already here.</b></p>{/if}
<a class="plate" href={wishLink({ ...basics, travel, stays: [{ place: id, nights: 2 }], fill: true })}>Plan two nights in {place.name}</a>

<style>
  .line { font-weight: 550; }
  .from { display: flex; gap: 1rem; align-items: baseline; }
  .plate { justify-self: start; }
</style>
