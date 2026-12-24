<!-- A black country boat with a woven roof and a brass-studded prow. Faces right. Water line at y = 176. -->
<script lang="ts">
  import Ink from './Ink.svelte';
  import ElfHead from './ElfHead.svelte';
  import type { ElfName } from './elves';
  let { riders = [] }: { riders?: ElfName[] } = $props();
  const seats = [150, 206, 262, 356];
</script>

<svg viewBox="0 0 520 220" class="boat" aria-hidden="true">
  {#each riders as who, i}
    <g class="rider"><Ink d="M{seats[i] - 20} 152 q2 -28 20 -28 q20 0 22 28Z" fill={['#fff', '#1d8f8a', '#ffc40c', '#d8321f'][i]} w={3} /></g>
    <svg x={seats[i] - 40} y="52" width="86" height="86" viewBox="0 0 96 96"><ElfHead {who} /></svg>
  {/each}
  <path d="M112 150 V68 M314 150 V68" class="ink" stroke-width="6" />
  <Ink d="M92 76 Q212 4 334 76 Q212 44 92 76Z" fill="#d9a04a" />
  <path d="M124 60 q4 6 2 11 M160 44 q4 8 2 14 M198 37 q3 8 1 15 M236 38 q2 8 0 15 M272 45 q1 8 -2 14 M306 61 q0 6 -3 10" class="ink" stroke-width="2.4" />
  <Ink d="M8 96 Q26 150 96 150 H410 Q474 146 502 70 Q520 146 430 196 Q400 204 260 204 H140 Q40 200 8 96Z" fill="#3b2a20" />
  <path d="M44 146 Q70 166 120 168 H400 Q452 162 482 126" stroke="var(--board)" stroke-width="5" fill="none" stroke-dasharray="1 13" stroke-linecap="round" />
  <g class="oar"><path d="M404 40 L452 214" class="ink" stroke-width="6" /><Ink d="M446 196 l16 -5 l10 27 q-10 8 -20 4Z" fill="#d9a04a" w={3} /></g>
</svg>
