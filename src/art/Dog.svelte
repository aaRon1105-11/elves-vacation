<!-- The station dog. Nobody invited it. It comes along anyway. -->
<script lang="ts">
  import Ink from './Ink.svelte';
</script>

<svg viewBox="0 0 110 82" class="dog" aria-hidden="true">
  <g class="limb back" style="transform-origin: 32px 48px"><Ink d="M27 46 h10 l-1 31 h-9Z" fill="#a8652f" w={3} /></g>
  <g class="limb front" style="transform-origin: 70px 48px"><Ink d="M66 46 h9 l1 31 h-9Z" fill="#a8652f" w={3} /></g>
  <Ink d="M24 34 Q4 30 8 12 Q12 2 22 9 Q12 13 20 22 Q24 26 32 28Z" fill="#c9803f" w={3} />
  <Ink d="M22 32 Q48 24 74 30 L80 52 Q52 58 24 52 Q18 42 22 32Z" fill="#c9803f" w={3} />
  <g class="limb front" style="transform-origin: 28px 48px"><Ink d="M22 46 h10 l1 31 h-9Z" fill="#c9803f" w={3} /></g>
  <g class="limb back" style="transform-origin: 76px 48px"><Ink d="M70 46 h10 l0 31 h-9Z" fill="#c9803f" w={3} /></g>
  <Ink d="M66 34 Q64 16 76 12 L74 1 L84 10 Q92 10 94 18 L106 24 Q107 32 98 33 L88 34 Q82 42 72 42Z" fill="#c9803f" w={3} />
  <circle cx="86" cy="20" r="2.4" fill="var(--ink)" />
  <circle cx="105" cy="25" r="3" fill="var(--ink)" />
  <path d="M68 36 Q74 42 83 38" stroke="var(--red)" stroke-width="5" fill="none" />
</svg>
