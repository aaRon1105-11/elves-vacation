<!-- A folded paper star, the kind hung outside homes in Kerala, Goa and Mumbai at Christmas. Seven points. -->
<script lang="ts">
  interface Props {
    colour?: string;
    tint?: string;
    points?: number;
    cord?: boolean;
  }
  let { colour = 'var(--red)', tint = '#ff8f6b', points = 7, cord = true }: Props = $props();
  const at = (r: number, a: number) => `${(50 + r * Math.sin(a)).toFixed(1)} ${(52 - r * Math.cos(a)).toFixed(1)}`;
  const facets = $derived(
    Array.from({ length: points }, (_, i) => {
      const a = (i / points) * Math.PI * 2;
      const h = Math.PI / points;
      return { light: `M50 52 L${at(46, a)} L${at(21, a - h)}Z`, dark: `M50 52 L${at(46, a)} L${at(21, a + h)}Z` };
    }),
  );
</script>

<g class="lantern">
  {#if cord}<path d="M50 -400 V6" class="ink" stroke-width="2.5" />{/if}
  <path d="M46 96 l-5 30 M50 96 v34 M54 96 l5 30" stroke={colour} stroke-width="4" stroke-linecap="round" />
  {#each facets as f}
    <path d={f.light} fill={tint} />
    <path d={f.dark} fill={colour} />
  {/each}
  {#each facets as f}<path d="{f.light} {f.dark}" class="ink" stroke-width="2.4" />{/each}
</g>
