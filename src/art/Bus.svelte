<!-- The red state bus, with bedding rolls and a trunk on the roof. Faces right. -->
<script lang="ts">
  import Ink from './Ink.svelte';
  import Wheel from './Wheel.svelte';
  import ElfHead from './ElfHead.svelte';
  import type { ElfName } from './elves';
  let { riders = [], to = '' }: { riders?: (ElfName | null)[]; to?: string } = $props();
  const windows = [44, 100, 156, 212, 268];
</script>

<svg viewBox="0 0 430 240" class="bus" aria-hidden="true">
  <!-- luggage on the roof -->
  <Ink d="M70 44 h54 v-22 h-54Z M92 22 v22 M102 22 v22" fill="#a8652f" w={3} />
  <Ink d="M130 44 q-8 -24 14 -24 h38 q18 4 10 24Z" fill="#f28c0f" w={3} />
  <Ink d="M202 44 h40 v-16 h-40Z M202 36 h40" fill="var(--teal)" w={3} />
  <path d="M50 48 V34 H262 V48 M50 41 H262" class="ink" stroke-width="3.5" />
  <path d="M22 70 V46 M34 70 V46 M22 54 h12 M22 62 h12" class="ink" stroke-width="3" />
  <Ink d="M20 200 V66 Q20 48 40 48 H352 Q392 48 400 96 L412 136 V200Z" fill="var(--red)" />
  <path d="M23 72 H396 L402 124 H23Z" fill="#ffe9c7" />
  <path d="M20 71 H390 M20 124 H407" class="ink" stroke-width="2.4" />
  {#each windows as x, i}
    {@const rider = riders[i]}
    <path d="M{x} 78 h46 v40 h-46Z" fill={rider ? '#fff3cf' : '#8fb9c9'} />
    {#if rider}
      <svg {x} y="78" width="46" height="40" viewBox="2 2 92 80" preserveAspectRatio="xMidYMax slice"><ElfHead who={rider} /></svg>
    {/if}
    <path d="M{x} 78 h46 v40 h-46Z" class="ink" stroke-width="3" />
  {/each}
  <Ink d="M328 76 H372 Q384 92 388 118 H328Z" fill="#cfeaf6" w={3} />
  <Ink d="M306 54 h72 v18 h-72Z" fill="#fffbe6" w={2.6} />
  <text x="342" y="68" text-anchor="middle" class="route">{to}</text>
  <path d="M20 160 H410" stroke="var(--board)" stroke-width="7" />
  <path d="M20 156 H409 M20 164 H410" class="ink" stroke-width="2" />
  <Ink d="M396 166 h16 v16 h-16Z" fill="var(--board)" w={3} />
  <path d="M396 90 q16 2 16 16 M412 100 v16" class="ink" stroke-width="4" />
  <path d="M58 202 a40 40 0 0 1 80 0Z M286 202 a40 40 0 0 1 80 0Z" fill="var(--ink)" />
  <path d="M14 200 H420" class="ink" stroke-width="6" />
  <Wheel x={98} y={206} r={29} tyre />
  <Wheel x={326} y={206} r={29} tyre />
</svg>
