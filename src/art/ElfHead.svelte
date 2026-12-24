<!-- Head and cap only, drawn around (45, 48). Used on its own at train and bus windows. -->
<script lang="ts">
  import Ink from './Ink.svelte';
  import { ELVES, type ElfName } from './elves';
  let { who }: { who: ElfName } = $props();
  const e = $derived(ELVES[who]);
</script>

<Ink d="M29 47 L9 38 Q12 55 30 57Z" fill={e.skin} w={3} />
<Ink d="M61 47 L81 38 Q78 55 60 57Z" fill={e.skin} w={3} />
<Ink d="M27 44 Q26 68 45 69 Q64 68 63 44Z" fill={e.skin} w={3} />
{#if e.face === 'shades'}
  <path d="M29 49 h13 v4 q-1 6 -7 6 q-6 0 -6 -6Z M47 49 h13 v4 q-1 6 -7 6 q-6 0 -6 -6Z M42 51 h5" fill="var(--ink)" stroke="var(--ink)" stroke-width="2" />
{:else}
  <circle cx="38" cy="53" r="2.6" fill="var(--ink)" />
  <circle cx="53" cy="53" r="2.6" fill="var(--ink)" />
{/if}
{#if e.face === 'moustache'}
  <path d="M31 60 Q39 55 45 60 Q51 55 59 60 Q53 65 45 61 Q37 65 31 60Z" fill="var(--ink)" />
{:else if e.face === 'grin'}
  <path d="M37 58 Q45 60 54 58 Q52 66 45 66 Q39 66 37 58Z" fill="#fff" stroke="var(--ink)" stroke-width="2.4" stroke-linejoin="round" />
{:else}
  <path d="M38 60 Q46 66 54 59" class="ink" stroke-width="2.6" />
{/if}
<Ink d="M24 42 Q25 18 47 11 Q68 5 80 20 Q67 18 65 29 Q67 35 66 42 Q45 33 24 42Z" fill={e.cap} w={3} />
<Ink d="M21 41 Q45 30 69 41 L68 49 Q45 38 22 49Z" fill={e.trim} w={3} />
<circle cx="81" cy="22" r="5" fill={e.trim} stroke="var(--ink)" stroke-width="3" />
