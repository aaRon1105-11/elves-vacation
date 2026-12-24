<!-- A blue sleeper coach. The elves get the emergency windows, which have no bars. -->
<script lang="ts">
  import Ink from './Ink.svelte';
  import Wheel from './Wheel.svelte';
  import ElfHead from './ElfHead.svelte';
  import type { ElfName } from './elves';
  import { drift } from './drift';
  interface Props {
    code?: string;
    place?: string;
    riders?: (ElfName | null)[];
    lit?: boolean;
  }
  let { code = '', place = '', riders = [], lit = false }: Props = $props();
  const windows = Array.from({ length: 6 }, (_, i) => 72 + i * 47);
</script>

<svg viewBox="0 0 420 196" class="coach" class:lit aria-hidden="true">
  <path d="M0 158 h420" class="ink" stroke-width="7" />
  <Ink d="M10 36 Q14 14 44 12 H376 Q406 14 410 36Z" fill="var(--steel)" />
  {#each [70, 140, 210, 280, 350] as x}<Ink d="M{x - 13} 12 q13 -9 26 0Z" fill="#8fa1ad" w={2.8} />{/each}
  <Ink d="M8 34 H412 V150 H8Z" fill="var(--coach)" />
  <path d="M10 53 H415 V105 H10Z" fill="var(--band)" />
  <path d="M8 52 H412 M8 105 H412" class="ink" stroke-width="2" />
  {#each [16, 368] as x, i}
    <g class="door" class:front={i === 1}>
      <Ink d="M{x} 44 h36 v104 h-36Z" fill="var(--coach-deep)" w={3} />
      <Ink d="M{x + 8} 58 h20 v28 h-20Z" fill="#dff1fa" w={2.6} />
    </g>
    <path d="M{x - 3} 78 v46 M{x + 39} 78 v46" stroke="var(--board)" stroke-width="3" />
  {/each}
  {#each windows as x, i}
    {@const rider = riders[i]}
    <path class="glass" d="M{x} 60 h36 v38 h-36Z" fill={rider || lit ? '#ffe08a' : '#28406f'} />
    {#if rider}
      <svg {x} y="60" width="36" height="38" viewBox="8 6 78 82" preserveAspectRatio="xMidYMax slice"><ElfHead who={rider} /></svg>
      <path d="M{x} 94 h36 v4 h-36Z" fill="var(--red)" />
    {:else}
      <path d="M{x} 69 h36 M{x} 79 h36 M{x} 89 h36" stroke="#cfe2ee" stroke-width="2.4" />
    {/if}
    <path d="M{x} 60 h36 v38 h-36Z" class="ink" stroke-width="3" />
  {/each}
  {#if code}
    <text x="72" y="138" class="code">{code}</text>
    <text x={72 + code.length * 21 + 8} y="136" class="place">{place}</text>
  {/if}
  <path class="snowcap" d={drift(16, 404, 24, 13, 3)} fill="#fff" stroke="var(--ink)" stroke-width="2.6" stroke-linejoin="round" />
  <path d="M150 158 h120 v14 h-120Z" fill="#4a5966" stroke="var(--ink)" stroke-width="3" />
  <path d="M46 162 h84 l-10 12 h-64Z M290 162 h84 l-10 12 h-64Z" fill="#4a5966" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round" />
  {#each [62, 114, 306, 358] as x}<Wheel {x} y={178} r={15} />{/each}
</svg>
