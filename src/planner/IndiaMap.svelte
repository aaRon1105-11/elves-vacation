<!-- India, with a station dot for each place and routes drawn the way printed maps draw a railway line. -->
<script lang="ts" module>
  export interface Dot { id: string; name: string; lat: number; lon: number; tone?: 'go' | 'caution' | 'stop'; order?: number; faint?: boolean; lit?: boolean }
</script>
<script lang="ts">
  import india from '../data/india.json';
  import type { Point } from '../lib/types';
  interface Props { dots: Dot[]; route?: Point[]; others?: Point[][]; label: string; onpick?: (id: string) => void }
  let { dots, route = [], others = [], label, onpick }: Props = $props();

  const LEFT = new Set(['mumbai', 'goa', 'gokarna', 'kochi', 'varkala', 'udaipur', 'jaisalmer', 'bhuj', 'delhi', 'jaipur', 'mysuru', 'amritsar', 'pune', 'surat', 'mangaluru', 'kozhikode', 'thiruvananthapuram']);
  const ABOVE = new Set(['shimla', 'darjeeling', 'munnar']);
  /** On a phone these names have room on the right. */
  const SWAP = new Set(['jaipur', 'udaipur', 'delhi']);
  /** Named on a phone before anything is chosen. */
  const MAIN = new Set(['delhi', 'mumbai', 'kolkata', 'hyderabad', 'kochi', 'varanasi', 'amritsar', 'shillong', 'puri', 'goa', 'bhuj', 'madurai']);
  const quiet = $derived(!dots.some((d) => d.order !== undefined || d.lit));
  const x = (p: Point) => (p.lon - india.lon) * india.scale;
  const y = (p: Point) => ((india.lat - p.lat) / india.cos) * india.scale;
  /** Joins the stops with gentle bends, as a line on a map would run. */
  const line = (pts: Point[]) =>
    pts.map((p, i) => {
      if (!i) return `M${x(p).toFixed(1)} ${y(p).toFixed(1)}`;
      const q = pts[i - 1];
      const [dx, dy] = [x(p) - x(q), y(p) - y(q)];
      const bend = i % 2 ? 0.12 : -0.12;
      return `Q${((x(p) + x(q)) / 2 - dy * bend).toFixed(1)} ${((y(p) + y(q)) / 2 + dx * bend).toFixed(1)} ${x(p).toFixed(1)} ${y(p).toFixed(1)}`;
    }).join('');
  const d = $derived(route.length > 1 ? line(route) : '');
</script>

<div class="map" role="group" aria-label={label} style="--w: {india.width}; --h: {india.height}">
  <svg viewBox="0 0 {india.width} {india.height}" aria-hidden="true">
    <path d={india.path} class="land" />
    {#each others as pts}<path d={line(pts)} class="other" />{/each}
    {#key d}
      {#if d}
        <path {d} class="rail" pathLength="1" />
        <path {d} class="ties" />
        <g class="loco" style="offset-path: path('{d}')"><rect x="-11" y="-6" width="22" height="12" rx="3" /><rect x="3" y="-4" width="5" height="8" class="glass" /></g>
      {/if}
    {/key}
  </svg>
  {#each dots as dot (dot.id)}
    <button
      type="button" class="dot {dot.tone ?? ''}" class:left={LEFT.has(dot.id)} class:above={ABOVE.has(dot.id)} class:chosen={dot.order !== undefined} class:faint={dot.faint} class:lit={dot.lit} class:swap={SWAP.has(dot.id)} class:below={dot.id === 'varanasi'} class:named={quiet && MAIN.has(dot.id)}
      style="left: {(x(dot) / india.width) * 100}%; top: {(y(dot) / india.height) * 100}%"
      aria-pressed={dot.order !== undefined} disabled={!onpick} onclick={() => onpick?.(dot.id)}
    ><i>{dot.order ?? ''}</i><span>{dot.name}</span></button>
  {/each}
</div>

<style>
  .map { position: relative; width: 100%; max-width: 46rem; margin-inline: auto; }
  svg { width: 100%; height: auto; overflow: visible; }
  .land { fill: #ffe395; stroke: var(--ink); stroke-width: 1.6; stroke-linejoin: round; }
  .other { fill: none; stroke: var(--ink); stroke-width: 1.2; stroke-dasharray: 5 4; opacity: 0.4; }
  .rail { fill: none; stroke: var(--ink); stroke-width: 6; stroke-dasharray: 1; animation: draw 1.6s ease-out both; }
  .ties { fill: none; stroke: #fff; stroke-width: 3; stroke-dasharray: 9 9; animation: show 0.3s 1.4s both; }
  .loco { fill: var(--red); stroke: var(--ink); stroke-width: 1.5; offset-rotate: auto; animation: run 9s linear infinite; }
  .loco .glass { fill: #fff; stroke: none; }
  @keyframes draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
  @keyframes show { from { opacity: 0; } }
  @keyframes run { from { offset-distance: 0%; } 92%, to { offset-distance: 100%; } }

  .dot { position: absolute; width: 30px; height: 30px; margin: -15px; padding: 0; border: 0; background: none; display: grid; place-items: center; }
  .dot i { display: grid; place-items: center; width: 14px; height: 14px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 3px var(--ink); font: 700 0.85rem/1 var(--text); color: #fff; }
  .dot span { position: absolute; left: 27px; top: 50%; translate: 0 -50%; font-weight: 650; font-size: 0.95rem; line-height: 1; white-space: nowrap; text-shadow: 0 0 3px #ffe395, 0 0 3px #ffe395, 0 0 5px #ffe395; pointer-events: none; }
  .dot.chosen span { left: 32px; }
  .dot.left span { left: auto; right: 27px; text-shadow: 0 0 3px var(--wall), 0 0 5px var(--wall); }
  .dot.left.chosen span { right: 32px; }
  .dot.above span { left: 50%; top: -3px; translate: -50% -50%; }
  .dot.go i { background: var(--go); }
  .dot.caution i { background: var(--caution); }
  .dot.stop i { background: var(--stop); }
  .dot.chosen i { width: 24px; height: 24px; background: var(--red); }
  .dot.faint { opacity: 0.55; }
  .dot.lit { z-index: 1; }
  .dot.lit i { width: 22px; height: 22px; }
  .dot:not(:disabled):hover i { box-shadow: 0 0 0 5px var(--ink); }
  .dot:disabled { color: inherit; cursor: default; }
  /* Phone: the map fills the height of the strip, and only names the places that matter now. */
  @media (max-width: 760px) {
    .map { justify-self: center; width: auto; height: 100%; aspect-ratio: var(--w) / var(--h); max-width: 100%; }
    .dot i { width: 12px; height: 12px; box-shadow: 0 0 0 2px var(--ink); }
    .dot.chosen i { width: 22px; height: 22px; }
    .dot span { font-size: 0.85rem; left: 25px; }
    .dot.left span { right: 25px; }
    .dot.chosen span { left: 32px; }
    .dot.left.chosen span { left: auto; right: 32px; }
    .dot.left.swap span { left: 25px; right: auto; }
    .dot.left.swap.chosen span { left: 32px; }
    .dot.below span { left: 50%; right: auto; top: 26px; translate: -50% 0; }
    .dot:not(.chosen, .faint, .lit, .named):not(:disabled) span { opacity: 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    .rail, .ties { animation: none; }
    .loco { display: none; }
  }
</style>
