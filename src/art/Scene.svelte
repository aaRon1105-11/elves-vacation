<!-- One stretch of country, 1350 x 900, with the travel surface in the bottom 135. -->
<script lang="ts">
  import Ink from './Ink.svelte';
  import Lantern from './Lantern.svelte';
  import Signal from './Signal.svelte';
  import type { SceneName } from '../lib/journey';
  import { drift } from './drift';
  let { name }: { name: SceneName } = $props();

  function rng(seed: number) {
    let s = seed;
    return () => ((s = (s * 16807) % 2147483647) / 2147483647);
  }
  const path = (p: number[][], close = true) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(0)} ${y.toFixed(0)}`).join('') + (close ? 'Z' : '');

  function ridge(peaks: number[][], base: number, seed: number, rough = 12) {
    const r = rng(seed);
    const out: number[][] = [[-20, base]];
    peaks.forEach((p, i) => {
      const from = out[out.length - 1];
      const n = 5;
      for (let k = 1; k <= n; k++) out.push([from[0] + ((p[0] - from[0]) * k) / n, from[1] + ((p[1] - from[1]) * k) / n + (k < n ? (r() - 0.5) * rough : 0)]);
    });
    out.push([1370, base]);
    return path(out);
  }
  function palm(x: number, y: number, h: number, lean = 20) {
    const tx = x + lean, ty = y - h;
    const trunk = `M${x - 7} ${y} Q${x + lean * 0.2} ${y - h * 0.5} ${tx - 4} ${ty} h8 Q${x + lean * 0.3 + 12} ${y - h * 0.5} ${x + 9} ${y}Z`;
    const fronds = [[-95, 40], [-88, -8], [-48, -42], [18, -52], [70, -28], [96, 14], [80, 52]]
      .map(([dx, dy]) => `M${tx} ${ty} Q${tx + dx * 0.5} ${ty + dy - 34} ${tx + dx} ${ty + dy} Q${tx + dx * 0.55} ${ty + dy * 0.6 - 4} ${tx} ${ty + 8}Z`)
      .join(' ');
    return { trunk, fronds };
  }
  const pine = (x: number, y: number, h: number) =>
    `M${x} ${y - h} l${h * 0.2} ${h * 0.34} h${-h * 0.08} l${h * 0.17} ${h * 0.3} h${-h * 0.08} l${h * 0.16} ${h * 0.3} h${-h * 0.74} l${h * 0.16} ${-h * 0.3} h${-h * 0.08} l${h * 0.17} ${-h * 0.3} h${-h * 0.08}Z`;
  const r = rng(77);
  const pines = Array.from({ length: 26 }, (_, i) => [i * 54 + r() * 26, 742 + r() * 26, 110 + r() * 90]);
  const mustard = Array.from({ length: 200 }, () => [r() * 1350, 640 + r() * 118]);
  const stones = Array.from({ length: 12 }, (_, i) => i * 116);
  const shops = [
    { x: 20, w: 210, c: '#1d8f8a', sign: 'चाय', s: '#fff' },
    { x: 236, w: 250, c: '#e2557a', sign: 'छाता मरम्मत', s: '#ffc40c' },
    { x: 492, w: 200, c: '#ffc40c', sign: 'फूल', s: '#d8321f' },
    { x: 698, w: 270, c: '#1f56a5', sign: 'STD ISD PCO', s: '#ffc40c' },
    { x: 974, w: 230, c: '#12805c', sign: 'नारियल पानी', s: '#fff' },
    { x: 1210, w: 150, c: '#f28c0f', sign: 'दर्ज़ी', s: '#fff' },
  ];
  const track = name === 'himalaya' || name === 'plains' || name === 'station';
  const road = name === 'ghats' || name === 'town';
  const strings = [[120, 60], [330, 96], [560, 70], [800, 104], [1020, 66], [1230, 92]];
  const inks = [['var(--red)', '#ff8f6b'], ['var(--board)', '#fff1a8'], ['var(--pink)', '#ffc0cf'], ['var(--teal)', '#a5e0d6']];
</script>

<svg viewBox="0 0 1350 900" preserveAspectRatio="none" aria-hidden="true">
  {#if name === 'himalaya'}
    <rect width="1350" height="900" fill="#f8bda4" />
    <Ink d={ridge([[90, 640], [230, 590], [330, 630], [560, 520], [700, 560], [900, 330], [1060, 470], [1190, 400], [1330, 520]], 780, 5, 26)} fill="#3d74b8" />
    <path d="M900 330 l-62 74 22 -6 14 30 24 -26 26 40 24 -34 30 22 14 -22 26 10Z M560 520 l-52 52 24 -4 18 24 20 -22 26 26 16 -20 22 8Z M1190 400 l-44 42 26 -2 16 22 20 -20 26 16 14 -14Z M230 590 l-38 30 20 0 14 18 18 -16 26 10Z" fill="#fff" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round" />
    <Ink d={ridge([[160, 660], [420, 620], [650, 670], [900, 610], [1180, 660]], 800, 9, 18)} fill="var(--teal)" />
    {#each pines as [x, y, h]}
      <Ink d={pine(x, y + 30, h)} fill="var(--leaf-deep)" w={3} />
      <path d="M{x} {y + 30 - h} l{h * 0.2} {h * 0.34} q{-h * 0.06} {-h * 0.07} {-h * 0.11} {-h * 0.02} q{-h * 0.05} {-h * 0.08} {-h * 0.1} {-h * 0.01} q{-h * 0.06} {-h * 0.06} {-h * 0.19} {h * 0.03}Z" fill="#fff" stroke="var(--ink)" stroke-width="2.4" stroke-linejoin="round" />
    {/each}
    <path d={drift(-20, 1370, 772, 20, 4)} fill="#fff" stroke="var(--ink)" stroke-width="3" />
  {:else if name === 'plains'}
    <rect width="1350" height="900" fill="#ffdc74" />
    <circle cx="1010" cy="420" r="92" fill="var(--red)" stroke="var(--ink)" stroke-width="4" />
    <Ink d={ridge([[200, 590], [340, 566], [520, 596], [760, 560], [960, 592], [1180, 570]], 780, 21, 16)} fill="#5f9e46" />
    <rect y="628" width="1350" height="160" fill="#f2b705" />
    <path d="M0 628 H1350" class="ink" stroke-width="3.5" />
    <path d="M-40 790 L240 628 M300 790 L460 628 M640 790 L680 628 M980 790 L900 628 M1320 790 L1120 628" stroke="#5f9e46" stroke-width="12" />
    {#each mustard as [x, y]}<circle cx={x} cy={y} r="4" fill="#fff3a0" />{/each}
    <Ink d="M250 628 v-78 h112 v78Z M238 552 l68 -34 l68 34Z M292 628 v-44 h28 v44Z" fill="#e9dcc3" w={3} />
    <Ink d="M368 606 h60 v12 h-60Z" fill="var(--steel)" w={3} /><path d="M428 612 q18 2 20 22" stroke="#9ccbe6" stroke-width="8" fill="none" />
    {#each [[560, 640, 1], [1190, 650, 1.25], [80, 646, 0.9]] as [x, y, k]}
      <g transform="translate({x} {y}) scale({k})"><Ink d="M-9 0 q6 -50 -2 -84 h18 q-6 40 6 84Z" fill="#7a4a28" /><Ink d="M-74 -92 q-12 -44 34 -52 q8 -40 52 -32 q46 -8 48 36 q34 22 6 50 q-30 26 -70 14 q-48 14 -70 -16Z" fill="#2f7d3d" /></g>
    {/each}
  {:else if name === 'station'}
    <rect width="1350" height="900" fill="#9ad8e0" />
    <Ink d={ridge([[120, 620], [320, 590], [600, 630], [860, 580], [1130, 620]], 780, 31, 14)} fill="#57a37a" />
    <Ink d="M1096 720 L1112 470 M1204 720 L1188 470 M1100 640 h100 M1106 560 h88 M1100 640 l94 -80 M1200 640 l-94 -80" w={5} />
    <Ink d="M1070 474 V380 Q1150 354 1230 380 V474 Q1150 496 1070 474Z" fill="#e9dcc3" />
    <Ink d="M330 740 V560 H890 V740Z" fill="#f4d9a8" />
    <Ink d="M296 566 L364 488 H856 L924 566Z" fill="#c8502e" />
    <Ink d="M530 488 V420 h160 v68 M510 424 l100 -52 l100 52Z" fill="#c8502e" />
    <circle cx="612" cy="462" r="20" fill="#fff" stroke="var(--ink)" stroke-width="4" /><path d="M612 462 v-12 M612 462 l9 5" class="ink" stroke-width="3" />
    {#each [364, 470, 576, 682, 788] as x}<Ink d="M{x} 740 V636 Q{x + 34} 594 {x + 68} 636 V740Z" fill="#7b5b3c" w={3} />{/each}
    <g transform="translate(966 508)"><Signal state="go" post={100} /></g>
    <Ink d="M0 736 H1350 V782 H0Z" fill="#cfc6b4" /><path d="M0 744 H1350" stroke="var(--board)" stroke-width="9" />
    <g transform="translate(120 560)"><Ink d="M8 178 V40 h12 V178Z M150 178 V40 h12 V178Z" fill="#6d7c88" w={3} /><Ink d="M-20 0 H190 V96 H-20Z" fill="var(--board)" />
      <text x="85" y="36" text-anchor="middle" class="b1">जंक्शन</text><text x="85" y="76" text-anchor="middle" class="b2">JUNCTION</text></g>
  {:else if name === 'ghats'}
    <rect width="1350" height="900" fill="#cbead8" />
    <Ink d="M-20 780 V520 L60 440 H190 L240 500 L300 506 L350 420 H520 L590 520 L660 520 L740 380 H930 L1000 470 L1060 480 L1120 430 H1260 L1370 540 V780Z" fill="#4ea07a" />
    <path d="M60 466 H196 M356 446 H526 M730 412 H946 M716 446 H968 M1110 460 H1284" class="ink" stroke-width="2.4" opacity=".55" />
    <Ink d="M806 384 q10 90 -6 180 q-6 90 -26 200 h104 q-24 -110 -22 -200 q2 -100 -6 -180Z" fill="#fff" />
    <path d="M822 420 v110 M838 460 v130 M812 600 v110 M848 640 v90" stroke="#9ccbe6" stroke-width="6" stroke-linecap="round" />
    <Ink d={ridge([[150, 640], [360, 600], [560, 660], [760, 700], [930, 640], [1160, 590], [1300, 640]], 790, 45, 20)} fill="var(--leaf)" />
    <Ink d={ridge([[100, 710], [300, 684], [620, 726], [980, 700], [1240, 690]], 790, 52, 22)} fill="var(--leaf-deep)" />
    {#each stones as x, i}<Ink d="M{x} 768 V728 Q{x + 28} 718 {x + 56} 728 V768Z" fill={i % 2 ? '#2b3345' : '#fff'} w={3} />{/each}
  {:else if name === 'town'}
    <rect width="1350" height="900" fill="#ffcb75" />
    {#each shops as s, i}
      <Ink d="M{s.x} 770 V{500 + (i % 3) * 26} H{s.x + s.w} V770Z" fill={i % 2 ? '#f7e6c8' : '#fff6e0'} />
      <Ink d="M{s.x - 16} {508 + (i % 3) * 26} L{s.x + 26} {444 + (i % 3) * 26} H{s.x + s.w - 26} L{s.x + s.w + 16} {508 + (i % 3) * 26}Z" fill="#c8502e" />
      <Ink d="M{s.x + 14} {566 + (i % 3) * 14} h{s.w - 28} v44 h{-(s.w - 28)}Z" fill={s.c} w={3} />
      <text x={s.x + s.w / 2} y={598 + (i % 3) * 14} text-anchor="middle" class="sign" fill={s.s} textLength={Math.min(s.w - 60, s.sign.length * 17)}>{s.sign}</text>
      <Ink d="M{s.x + 24} 770 V{626 + (i % 3) * 14} H{s.x + s.w - 24} V770Z" fill="#8a6a4a" w={3} />
      <path d={Array.from({ length: 6 }, (_, k) => `M${s.x + 24} ${650 + k * 20} H${s.x + s.w - 24}`).join('')} class="ink" stroke-width="2" opacity=".5" />
    {/each}
    <path d="M530 640 q12 60 0 118 M556 640 q12 60 0 118 M582 640 q12 60 0 118 M608 640 q12 60 0 118 M634 640 q12 60 0 118" stroke="var(--marigold)" stroke-width="13" stroke-dasharray="1 12" stroke-linecap="round" fill="none" />
    <path d="M0 370 Q330 440 675 374 T1350 380" class="ink" stroke-width="3" />
    {#each strings as [x], i}<svg {x} y={392 + (i % 2) * 14} width="64" height="84" viewBox="0 0 100 132" overflow="visible"><Lantern colour={inks[i % 4][0]} tint={inks[i % 4][1]} cord={false} /></svg>{/each}
  {:else if name === 'backwater'}
    <rect width="1350" height="900" fill="#fb9b6a" />
    <circle cx="300" cy="500" r="72" fill="var(--board)" stroke="var(--ink)" stroke-width="4" />
    <Ink d={ridge([[180, 616], [420, 600], [700, 622], [980, 598], [1220, 616]], 680, 61, 10)} fill="var(--leaf)" />
    {#each [[60, 200, -24], [170, 240, 16], [430, 210, -14], [540, 260, 26], [980, 230, -20], [1090, 280, 18], [1250, 220, 26]] as [x, h, l]}
      {@const p = palm(x, 640, h, l)}<Ink d={p.trunk} fill="#7a4a28" w={3} /><Ink d={p.fronds} fill="var(--leaf-deep)" w={3} />
    {/each}
    <rect y="634" width="1350" height="270" fill="#1a7f86" /><path d="M0 634 H1350" class="ink" stroke-width="4" />
    <Ink d="M760 704 L800 452 L890 640 M800 452 L690 560 M800 452 L900 540" w={6} /><path d="M690 560 Q796 640 900 540 Q800 590 690 560Z" fill="#fff" fill-opacity=".5" stroke="var(--ink)" stroke-width="3" />
    <path d={Array.from({ length: 34 }, (_, i) => `M${(i * 197) % 1330} ${660 + ((i * 53) % 230)} q14 -8 28 0 t28 0`).join('')} stroke="#9fdcd6" stroke-width="4" fill="none" stroke-linecap="round" />
  {:else}
    <rect width="1350" height="900" fill="#234f86" />
    <rect y="420" width="1350" height="190" fill="#f0662f" />
    <circle cx="560" cy="606" r="96" fill="var(--board)" stroke="var(--ink)" stroke-width="4" />
    <rect y="604" width="1350" height="130" fill="#0e6c84" /><path d="M0 604 H1350" class="ink" stroke-width="4" />
    <path d="M500 624 h120 M470 646 h180 M510 668 h100 M530 690 h60" stroke="var(--board)" stroke-width="8" stroke-linecap="round" />
    <rect y="724" width="1350" height="180" fill="#d99a55" />
    <path d="M0 724 q60 -18 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0" fill="#fff" stroke="var(--ink)" stroke-width="3" />
    {#each [[1010, 400, 40], [1250, 340, -46]] as [x, h, l]}{@const p = palm(x, 770, h, l)}<Ink d={p.trunk} fill="#5b3a22" w={3} /><Ink d={p.fronds} fill="var(--leaf-deep)" w={3} />{/each}
    <Ink d="M1060 770 V660 H1220 V770Z" fill="#a8652f" /><Ink d="M1030 672 L1086 606 H1196 L1250 672Z" fill="#d9a04a" />
    <svg x="1110" y="668" width="56" height="74" viewBox="0 0 100 132"><Lantern colour="var(--board)" tint="#fff1a8" cord={false} /></svg>
  {/if}

  {#if track}
    <rect y="782" width="1350" height="118" fill="#8d7f78" /><path d="M0 782 H1350" class="ink" stroke-width="3.5" />
    <path d={Array.from({ length: 27 }, (_, i) => `M${i * 50 + 8} 832 h30`).join('')} stroke="#4a3527" stroke-width="12" />
    <path d="M0 824 H1350" stroke="var(--ink)" stroke-width="9" /><path d="M0 822 H1350" stroke="#cfd8de" stroke-width="3" />
    {#if name === 'himalaya'}
      <path d={drift(-20, 1370, 800, 12, 6)} fill="#fff" stroke="var(--ink)" stroke-width="2.6" />
      <path d={Array.from({ length: 27 }, (_, i) => `M${i * 50 + 12} 826 q11 -8 22 0Z`).join('')} fill="#fff" />
      <path d="{drift(-20, 1370, 862, 14, 11)} M-20 860 H1370 V910 H-20Z" fill="#fff" />
      <path d={drift(-20, 1370, 862, 14, 11).split(' Q1368')[0]} class="ink" stroke-width="2.6" />
      <path d="M60 884 q60 -9 130 0 M420 880 q90 -10 170 2 M820 886 q60 -8 120 0 M1120 880 q70 -8 140 2" stroke="#b9d3e6" stroke-width="5" fill="none" stroke-linecap="round" />
    {/if}
  {:else if road}
    <rect y="768" width="1350" height="132" fill="#59616e" /><path d="M0 768 H1350" class="ink" stroke-width="3.5" />
    <path d="M0 862 H1350" stroke="#fff" stroke-width="8" stroke-dasharray="60 45" />
  {/if}
</svg>

<style>
  .b1 { font: 700 32px var(--text); }
  .b2 { font: 800 28px var(--text); }
  .sign { font: 750 26px var(--text); }
</style>
