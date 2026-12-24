<!-- A yellow station board: local script, Hindi, English, and the height above the sea. -->
<script lang="ts">
  import type { Place } from '../lib/types';
  let { place, small = false }: { place: Place; small?: boolean } = $props();
</script>

<div class="board" class:small>
  {#if place.local && place.local !== place.hindi}<span class="script" lang={place.localLang ?? undefined}>{place.local}</span>{/if}
  <span class="script" lang="hi">{place.hindi}</span>
  <span class="name">{place.name}</span>
  <span class="height">{place.rail.station}, {place.elevationM} m above the sea</span>
</div>

<style>
  .board { display: grid; justify-items: center; justify-self: start; min-width: 15rem; padding: 0.6rem 1.6rem 0.5rem; background: var(--board); color: #111; border-radius: 4px; box-shadow: 0 0 0 3px #111 inset, 0 0 0 1px #111; text-align: center; line-height: 1.18; }
  .script { font-weight: 700; font-size: 1.45rem; }
  .name { font: 400 2rem/1.15 var(--display); }
  .height { font-size: 0.85rem; font-weight: 600; margin-top: 0.15rem; }
  .small { min-width: 0; padding: 0.4rem 1rem; }
  .small .script { font-size: 1.05rem; }
  .small .name { font-size: 1.35rem; }
</style>
