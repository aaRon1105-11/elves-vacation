<!-- Four in one auto, which is one more than the driver agreed to. Faces right. -->
<script lang="ts">
  import Ink from './Ink.svelte';
  import Wheel from './Wheel.svelte';
  import ElfHead from './ElfHead.svelte';
  import type { ElfName } from './elves';
  let { riders = [] }: { riders?: ElfName[] } = $props();
  const seats = [[40, 62], [82, 70], [118, 60], [176, 72]];
</script>

<svg viewBox="0 0 270 220" class="auto" aria-hidden="true">
  <path d="M32 58 H196 V150 H32Z" fill="#3a2c1c" />
  {#each riders as who, i}
    <svg x={seats[i][0] - 30} y={seats[i][1] - 34} width="84" height="84" viewBox="0 0 96 96"><ElfHead {who} /></svg>
  {/each}
  <Ink d="M14 60 Q18 18 64 16 H168 Q214 18 234 74 L222 78 Q206 44 176 42 H56 Q36 44 32 84 V120 H14Z" fill="var(--board)" />
  <path d="M60 18 V42 M112 17 V42 M160 17 V42" class="ink" stroke-width="2.4" />
  <path d="M226 76 L240 132" class="ink" stroke-width="6" />
  <Ink d="M12 118 H60 L72 138 H168 L180 118 H206 L238 128 Q252 142 250 168 H216 Q214 184 196 184 H92 Q88 162 58 162 Q34 162 30 184 H16 Q10 150 12 118Z" fill="#15803d" />
  <path d="M74 150 H178" stroke="var(--board)" stroke-width="6" />
  <Ink d="M196 96 h16 v20 h-16Z" fill="#fff" w={2.6} />
  <path d="M212 118 L196 104 M190 100 h14" class="ink" stroke-width="4" />
  <circle cx="246" cy="142" r="8" fill="#fff3cf" stroke="var(--ink)" stroke-width="3" />
  <Wheel x={60} y={190} r={24} tyre />
  <Wheel x={230} y={192} r={22} tyre />
</svg>
