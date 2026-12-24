<!-- A small jet with a blue tail and four big windows, one for each elf. Faces right. -->
<script lang="ts">
  import Ink from './Ink.svelte';
  import ElfHead from './ElfHead.svelte';
  import type { ElfName } from './elves';
  let { riders = [] }: { riders?: ElfName[] } = $props();
  const windows = [186, 252, 318, 384];
</script>

<svg viewBox="0 0 640 236" class="plane" aria-hidden="true">
  <Ink d="M58 106 L20 14 H68 L156 92Z" fill="var(--coach)" />
  <path d="M34 48 H100 M28 33 H86" stroke="var(--marigold)" stroke-width="9" />
  <path d="M58 106 L20 14 H68 L156 92" class="ink" stroke-width="3.5" />
  <Ink d="M30 112 Q90 84 170 80 H500 Q584 86 624 140 Q630 154 604 162 Q566 174 500 176 H236 Q120 170 30 112Z" fill="#fff" />
  <path d="M80 144 H623 Q626 156 604 162 Q566 174 500 176 H236 Q150 172 80 144Z" fill="var(--coach)" />
  <path d="M74 141 H621" stroke="var(--marigold)" stroke-width="8" />
  <path d="M30 112 Q90 84 170 80 H500 Q584 86 624 140 Q630 154 604 162 Q566 174 500 176 H236 Q120 170 30 112Z" class="ink" stroke-width="3.5" />
  {#each windows as x, i}
    {@const rider = riders[i]}
    <path d="M{x + 10} 88 h34 q10 0 10 10 v26 q0 10 -10 10 h-34 q-10 0 -10 -10 v-26 q0 -10 10 -10Z" fill="#ffe08a" />
    {#if rider}<svg {x} y="88" width="54" height="46" viewBox="2 2 92 80" preserveAspectRatio="xMidYMax slice"><ElfHead who={rider} /></svg>{/if}
    <path d="M{x + 10} 88 h34 q10 0 10 10 v26 q0 10 -10 10 h-34 q-10 0 -10 -10 v-26 q0 -10 10 -10Z" class="ink" stroke-width="3.5" />
  {/each}
  <path d="M470 92 h28 v44 h-28Z" class="ink" stroke-width="2.6" />
  <Ink d="M546 98 L584 106 Q600 116 608 130 H556Z" fill="#cfeaf6" w={3} />
  <path d="M572 103 L578 130" class="ink" stroke-width="2.6" />
  <Ink d="M44 120 L4 106 H48 L104 128Z" fill="var(--coach-deep)" w={3} />
  <Ink d="M300 178 H364 Q382 180 382 195 Q382 210 364 212 H300 Q288 208 288 195 Q288 182 300 178Z" fill="#fff" w={3} />
  <path d="M362 178 Q382 180 382 195 Q382 210 362 212 Q370 195 362 178Z" fill="var(--ink)" />
  <Ink d="M290 154 L186 222 H232 L420 160Z" fill="var(--steel)" />
</svg>
