<!-- Every way to make one stretch, with time and fare. Used on the home page and inside a plan. -->
<script lang="ts">
  import { rupees } from '../lib/estimate';
  import { ECATERING, HOP, hours, IRCTC } from '../lib/show';
  import type { By, Way } from '../lib/travel';
  interface Props { ways: Way[]; chosen: By; people: number; date?: string; onchoose?: (by: By) => void }
  let { ways, chosen, people, date, onchoose }: Props = $props();
  const LABEL: Record<By, string> = { sleeper: 'Train, sleeper', ac3: 'Train, third AC', ac2: 'Train, second AC', flight: 'Flight', bus: 'Bus', cab: 'Cab' };
  const open = $derived(ways.find((w) => w.by === chosen) ?? ways[0]);
  const train = $derived(open?.steps.find((s) => s.mode === 'train'));
</script>

{#if ways.length}
  <div class="ways" role="group" aria-label="Ways to get there">
    {#each ways as w (w.by)}
      <button type="button" class:on={w === open} aria-pressed={w === open} onclick={() => onchoose?.(w.by)}>
        <span class="by">{LABEL[w.by]}</span><span class="time">{hours(w.minutes)}</span><b>{rupees(w.cost)}</b>
      </button>
    {/each}
  </div>
  <div class="detail">
    {#if open.steps.length > 1}
      <ol>{#each open.steps as s}<li><b>{HOP[s.mode]}</b> {s.from} to {s.to}<span>{hours(s.minutes)}, {rupees(s.cost)}</span></li>{/each}</ol>
    {/if}
    {#if train?.codes}
      <p>On IRCTC, search {train.codes[0]} to {train.codes[1]}{date ? ` for ${date}` : ''}. To order food you need the PNR on your ticket.</p>
      <p class="links"><a href={IRCTC} target="_blank" rel="noopener">Book on IRCTC</a><a href={ECATERING} target="_blank" rel="noopener">Order food to your seat</a></p>
    {/if}
    <p class="note">Estimate for {people === 1 ? 'one person' : `${people} people`}, one way.</p>
  </div>
{/if}

<style>
  .ways { display: grid; border-block: 1px solid #b9c4c0; }
  button { display: grid; grid-template-columns: 1fr auto 5.2rem; align-items: center; gap: 0.8rem; min-height: 46px; padding: 0.3rem 0.7rem; border: 0; background: none; text-align: left; font-variant-numeric: tabular-nums; }
  button + button { border-top: 1px solid #dbe3df; }
  button:hover { background: #fff4cf; }
  button b { text-align: right; }
  button.on { background: var(--board); color: #111; }
  .by { font-weight: 600; }
  .detail { display: grid; gap: 0.5rem; padding-top: 0.7rem; font-size: var(--size-small); }
  ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.2rem; }
  li { display: flex; flex-wrap: wrap; gap: 0 0.4rem; }
  li span { margin-left: auto; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .links { display: flex; flex-wrap: wrap; gap: 0 1.4rem; font-weight: 650; font-size: var(--size-body); }
  .links a { padding: 0.5rem 0; }
</style>
