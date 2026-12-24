<!-- A photograph of a stop, framed like the window of a sleeper coach. Shows nothing when we have no photo. -->
<script lang="ts">
  import { photoOf } from '../lib/photos';
  let { id, name, small = false }: { id: string | undefined; name: string; small?: boolean } = $props();
  const photo = $derived(photoOf(id));
</script>

{#if photo}
  <span class="window" class:small><img src={photo.src} alt={photo.shows ?? name} width="720" height="480" loading="lazy" decoding="async" /></span>
{/if}

<style>
  .window { display: block; aspect-ratio: 3 / 2; overflow: hidden; border: 5px solid var(--coach); border-radius: 12px; background: var(--band); }
  .small { border-width: 3px; border-radius: 7px; }
  img { display: block; width: 100%; height: 100%; object-fit: cover; }
</style>
