<!-- One printed shape: a flat colour, then its keyline, a little out of register like an old matchbox label. -->
<script lang="ts">
  interface Props {
    d: string;
    fill?: string;
    w?: number;
    dx?: number;
    dy?: number;
  }
  let { d, fill = 'none', w = 3.5, dx = 2.4, dy = 1.6 }: Props = $props();
</script>

{#if fill !== 'none'}<path {d} {fill} transform="translate({dx} {dy})" />{/if}
<path {d} class="ink" stroke-width={w} />
