<!-- The electric engine, with a marigold garland as on an opening run. Faces right. -->
<script lang="ts">
  import Ink from './Ink.svelte';
  import Wheel from './Wheel.svelte';
  import Lantern from './Lantern.svelte';
  import { drift } from './drift';
  /** Set when the engine is turned round, so its lettering still reads the right way. */
  let { turned = false }: { turned?: boolean } = $props();
  const garland = Array.from({ length: 23 }, (_, i) => {
    const t = i / 22;
    return [42 + t * 356, 74 + Math.abs(Math.sin(t * Math.PI * 4)) * 17];
  });
</script>

<svg viewBox="0 0 440 236" class="engine" aria-hidden="true">
  <path d="M0 198 h22 M418 198 h20" class="ink" stroke-width="7" />
  <!-- pantograph -->
  <path d="M128 50 L166 26 L134 6 M100 5 h70 M108 52 h44" class="ink" stroke-width="4.5" />
  <Ink d="M236 52 v-13 h64 v13Z M322 52 v-9 h28 v9Z" fill="var(--steel)" w={3} />
  <Ink d="M16 188 V118 L44 54 H384 L424 118 V188Z" fill="var(--red)" />
  <path d="M18 128 H427 V152 H18Z" fill="#ffe9c7" />
  <path d="M16 127 H424 M16 152 H424" class="ink" stroke-width="2.4" />
  <Ink d="M376 64 L406 114 H362 V64Z" fill="#cfeaf6" w={3} />
  <Ink d="M56 64 L30 114 H70 V64Z" fill="#cfeaf6" w={3} />
  {#each [112, 158, 204, 250, 296] as x}
    <path d="M{x} 98 h32 M{x} 106 h32 M{x} 114 h32" class="ink" stroke-width="2.6" />
  {/each}
  <text x="222" y="147" class="number" text-anchor="middle" transform={turned ? "translate(444 0) scale(-1 1)" : undefined}>02512 ELF SPECIAL</text>
  <Ink d="M412 134 h13 v13 h-13Z" fill="var(--board)" w={3} />
  <path class="snowcap" d="{drift(40, 236, 58, 11, 5)} {drift(238, 300, 42, 9, 2)} {drift(300, 390, 58, 11, 8)}" fill="#fff" stroke="var(--ink)" stroke-width="2.6" stroke-linejoin="round" />
  {#each garland as [x, y], i}
    <circle cx={x} cy={y} r="6.5" fill={i % 3 === 1 ? 'var(--board)' : 'var(--marigold)'} stroke="var(--ink)" stroke-width="2" />
  {/each}
  <path d="M424 172 l14 24 h-22Z M18 188 h404 v10 h-404Z" fill="#4a5966" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round" />
  <path d="M50 200 h112 l-10 14 h-92Z M268 200 h112 l-10 14 h-92Z" fill="#4a5966" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round" />
  {#each [66, 106, 146, 284, 324, 364] as x}<Wheel {x} y={217} r={16} />{/each}
  <svg x="384" y="64" width="50" height="66" viewBox="0 0 100 132"><Lantern colour="var(--board)" tint="#fff1a8" cord={false} /></svg>
</svg>
