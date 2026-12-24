<script lang="ts">
  import Ink from './Ink.svelte';
  let { state = 'go', post = 110 }: { state?: 'go' | 'caution' | 'stop'; post?: number } = $props();
  const lamps = $derived([
    { y: 30, on: state === 'stop', colour: 'var(--stop)' },
    { y: 66, on: state === 'caution', colour: 'var(--caution)' },
    { y: 102, on: state === 'go', colour: 'var(--go)' },
  ]);
</script>

<svg viewBox="0 0 76 {136 + post}" class="signal" aria-hidden="true">
  {#each Array.from({ length: Math.ceil(post / 22) }) as _, i}
    <path d="M32 {132 + i * 22} h12 v{Math.min(22, post - i * 22)} h-12Z" fill={i % 2 ? 'var(--ink)' : '#fff'} stroke="var(--ink)" stroke-width="3" />
  {/each}
  <Ink d="M12 24 Q12 6 38 6 Q64 6 64 24 V112 Q64 128 38 128 Q12 128 12 112Z" fill="#2b3345" />
  {#each lamps as l}
    <circle class="lamp" class:on={l.on} cx="38" cy={l.y} r="14" fill={l.on ? l.colour : '#0f1420'} stroke="var(--ink)" stroke-width="3" />
    {#if l.on}<path d="M30 {l.y - 4} q3 -6 9 -6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" />{/if}
    <path d="M22 {l.y - 12} q16 -11 32 0" class="ink" stroke-width="4" />
  {/each}
</svg>
