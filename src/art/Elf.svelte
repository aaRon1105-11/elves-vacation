<!-- A standing elf. Legs and arms turn with the CSS variable --swing, which the page sets as they walk. -->
<script lang="ts">
  import Ink from './Ink.svelte';
  import ElfHead from './ElfHead.svelte';
  import { ELVES, type ElfName } from './elves';
  let { who }: { who: ElfName } = $props();
  const e = $derived(ELVES[who]);
</script>

<svg viewBox="0 0 96 156" class="elf" aria-hidden="true">
  <g class="limb back" style="transform-origin: 53px 106px">
    <Ink d="M47 104 h13 l1 34 h-13Z" fill={e.legs} w={3} />
    <Ink d="M47 137 h13 q7 3 13 -5 q4 11 -6 15 h-20Z" fill={e.shoe} w={3} />
  </g>
  <g class="limb arm front" style="transform-origin: 62px 76px">
    <Ink d="M58 73 q15 10 14 30 l-9 2 q0 -14 -10 -22Z" fill={e.shirt} w={3} />
    <circle cx="68" cy="107" r="5" fill={e.skin} stroke="var(--ink)" stroke-width="3" />
  </g>
  <g class="limb front" style="transform-origin: 38px 106px">
    <Ink d="M32 104 h13 l1 34 h-13Z" fill={e.legs} w={3} />
    <Ink d="M32 137 h13 q7 3 13 -5 q4 11 -6 15 h-20Z" fill={e.shoe} w={3} />
  </g>
  {#if who === 'ilaichi'}
    <Ink d="M30 72 q-20 2 -20 20 v16 q8 6 20 3Z" fill="#d8321f" w={3} />
  {/if}
  <Ink d="M31 70 Q45 64 60 70 L67 111 Q46 118 24 111Z" fill={e.shirt} w={3} />
  <path d="M46 70 v22 M46 78 h.1 M46 86 h.1" class="ink" stroke-width="2.4" />
  <g class="limb arm back" style="transform-origin: 33px 76px">
    <Ink d="M35 73 q-15 10 -13 31 l9 1 q0 -13 10 -21Z" fill={e.shirt} w={3} />
    <circle cx="26" cy="108" r="5" fill={e.skin} stroke="var(--ink)" stroke-width="3" />
    {#if who === 'kishmish'}
      <!-- steel tiffin carrier -->
      <Ink d="M17 118 h19 v25 h-19Z M17 126 h19 M17 134 h19 M21 118 q5 -9 11 0" fill="var(--steel)" w={2.6} />
    {/if}
  </g>
  <ElfHead {who} />
</svg>
