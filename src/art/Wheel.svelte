<!-- Turns with the CSS variable --roll (degrees). -->
<script lang="ts">
  let { x, y, r, tyre = false }: { x: number; y: number; r: number; tyre?: boolean } = $props();
</script>

<g transform="translate({x} {y})">
  <circle {r} fill={tyre ? 'var(--ink)' : '#6d7c88'} stroke="var(--ink)" stroke-width="3.5" />
  <g class="wheel">
    {#if tyre}<circle r={r * 0.52} fill="var(--steel)" stroke="var(--ink)" stroke-width="2.5" />{/if}
    <path d="M0 {-r * 0.5} V{r * 0.5} M{-r * 0.5} 0 H{r * 0.5}" stroke="var(--ink)" stroke-width="3" />
  </g>
</g>
