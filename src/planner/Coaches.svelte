<!-- The trip as a train: one coach a day. On a phone you swipe it to change day. Stops can be dropped on a coach. -->
<script lang="ts">
  import Engine from '../art/Engine.svelte';
  import { known } from '../lib/data';
  import { rupees, type Estimate } from '../lib/estimate';
  import { dateOf, showDate } from '../lib/trip';
  import type { Trip } from '../lib/types';
  interface Props { trip: Trip; est: Estimate; day: number; light: string; onday: (i: number) => void; ondropstop: (day: number, item: string) => void; onadd: () => void }
  let { trip, est, day, light, onday, ondropstop, onadd }: Props = $props();
  let strip: HTMLElement;
  let over = $state(-1);
  let asked = 0;

  const coaches = () => [...strip.querySelectorAll<HTMLElement>('.coach')];
  const isPhone = () => matchMedia('(max-width: 760px)').matches;
  const calm = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth') as ScrollBehavior;
  $effect(() => {
    const el = coaches()[day];
    if (!el) return;
    const left = el.offsetLeft - (strip.clientWidth - el.offsetWidth) / 2;
    if (Math.abs(left - strip.scrollLeft) < 8) return;
    asked = Date.now();
    strip.scrollTo({ left, behavior: calm() });
  });
  function swiped() {
    if (!isPhone() || Date.now() - asked < 700) return;
    const mid = strip.scrollLeft + strip.clientWidth / 2;
    const near = coaches().map((el, i) => [Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid), i]).sort((a, b) => a[0] - b[0])[0]?.[1];
    if (near !== undefined && near !== day) onday(near);
  }
</script>

<div class="rake">
  <div class="strip" bind:this={strip} onscroll={swiped}>
    <div class="loco"><Engine turned /></div>
    {#each trip.days as d, i (d.id)}
      <button
        type="button" class="coach" class:on={i === day} class:over={over === i} aria-pressed={i === day}
        onclick={() => onday(i)}
        ondragover={(e) => { e.preventDefault(); over = i; }} ondragleave={() => (over = -1)}
        ondrop={(e) => { e.preventDefault(); over = -1; ondropstop(i, e.dataTransfer?.getData('text/plain') ?? ''); }}
      >
        <span class="windows" aria-hidden="true">{#each Array(6) as _, n}<i class:lit={n < d.items.length}></i>{/each}</span>
        <span class="code">D{i + 1}</span>
        <span class="what"><b>{known.places.get(d.place)?.name ?? d.place}</b>{showDate(dateOf(trip, i))}</span>
      </button>
    {/each}
    <button type="button" class="add" onclick={onadd}>Add a day</button>
  </div>
  <div class="led">
    <span>Day {day + 1} of {trip.days.length}, about {rupees(est.days[day] ?? 0)}</span>
    <a href="#costs"><i class="lamp {light}"></i>Whole trip {rupees(est.total)}</a>
  </div>
</div>

<style>
  .rake { position: sticky; top: 0; z-index: 10; background: var(--wall-deep); }
  .strip { position: relative; display: flex; align-items: flex-end; gap: 7px; overflow-x: auto; overscroll-behavior-x: contain; padding: 0.8rem var(--gutter) 0; scrollbar-width: thin; background: linear-gradient(transparent calc(100% - 7px), var(--ink) 0); animation: pull 1.5s cubic-bezier(0.15, 0.7, 0.2, 1); }
  @keyframes pull { from { translate: 100vw; } }
  .loco { flex: none; width: 196px; margin-bottom: 2px; transform: scaleX(-1); }
  .coach { position: relative; flex: none; width: 212px; height: 104px; padding: 0; border: 0; text-align: left; color: #fff; background: radial-gradient(circle, #6d7683 0 3px, #20283a 4px 8px, transparent 9px) 22px 100% / 22px 20px no-repeat, radial-gradient(circle, #6d7683 0 3px, #20283a 4px 8px, transparent 9px) 46px 100% / 22px 20px no-repeat, radial-gradient(circle, #6d7683 0 3px, #20283a 4px 8px, transparent 9px) 144px 100% / 22px 20px no-repeat, radial-gradient(circle, #6d7683 0 3px, #20283a 4px 8px, transparent 9px) 168px 100% / 22px 20px no-repeat, linear-gradient(var(--steel) 0 9px, var(--coach) 9px 90px, #20283a 90px 95px, transparent 95px); border-radius: 9px 9px 0 0; }
  .coach.on { --coach: var(--red); }
  .coach.over { outline: 4px dashed var(--ink); }
  .coach:not(.on):hover { --coach: var(--coach-deep); }
  .windows { position: absolute; inset: 17px 0 auto; height: 25px; background: var(--band); display: flex; justify-content: space-evenly; align-items: center; }
  .coach.on .windows { background: #ffe3a6; }
  .windows i { width: 21px; height: 17px; border-radius: 2px; background: #22304f; }
  .windows .lit { background: var(--board); box-shadow: 0 0 0 1.5px #22304f; }
  .code { position: absolute; left: 11px; top: 45px; font: 400 1.7rem/1.3 var(--display); color: var(--board); }
  .what { position: absolute; left: 60px; right: 6px; top: 46px; font-size: 0.85rem; line-height: 1.2; }
  .what b { display: block; font-size: 1.02rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .coach:focus-visible { outline-offset: -4px; outline-color: #fff; }
  .add { flex: none; min-height: 48px; margin: 0 0 24px 0.6rem; padding: 0 1rem; border: 2px dashed var(--ink); border-radius: 6px; background: none; font-weight: 650; }
  .led { display: flex; justify-content: space-between; gap: 1rem; align-items: center; padding: 0 var(--gutter); min-height: 44px; background: var(--led-back); color: var(--led); font-weight: 650; font-variant-numeric: tabular-nums; }
  .led a { display: flex; align-items: center; gap: 0.6rem; min-height: 44px; }
  .led a:focus-visible { outline-color: var(--led); }
  .lamp { width: 15px; height: 15px; border-radius: 50%; background: var(--go); box-shadow: 0 0 10px currentColor; color: var(--go); }
  .lamp.caution { background: var(--caution); color: var(--caution); }
  .lamp.stop { background: #ff4b35; color: #ff4b35; }
  @media (max-width: 760px) {
    .strip { scroll-snap-type: x proximity; padding-inline: calc(50vw - 125px); scrollbar-width: none; }
    .strip::-webkit-scrollbar { display: none; }
    .coach { width: 250px; scroll-snap-align: center; background-position: 26px 100%, 50px 100%, 178px 100%, 202px 100%, 0 0; }
    .led { font-size: 0.95rem; }
  }
</style>
