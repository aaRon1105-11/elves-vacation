<!-- What comes out of the printer: the whole plan on one ticket. -->
<script lang="ts">
  import { known } from '../lib/data';
  import { arrival, node, rupees, wayHome, type Estimate } from '../lib/estimate';
  import { HOP, hours } from '../lib/show';
  import { dateOf, showDate } from '../lib/trip';
  import type { Trip } from '../lib/types';
  let { trip, est }: { trip: Trip; est: Estimate } = $props();
  const home = $derived(wayHome(trip, known));
</script>

<div class="ticket">
  <header><strong>Elves' Vacation</strong><span lang="hi">शुभ यात्रा</span></header>
  <h2>{trip.name}</h2>
  <p>{trip.people} {trip.people === 1 ? 'person' : 'people'} from {node(trip.from, known)?.name}, {showDate(dateOf(trip, 0), true)} to {showDate(dateOf(trip, trip.days.length - 1), true)}</p>
  <table><tbody>
    {#each trip.days as d, i}
      <tr><th>D{i + 1}<small>{showDate(dateOf(trip, i))}</small></th><td>
        <b>{known.places.get(d.place)?.name}</b>
        {#each arrival(trip, i, known) as s}<div>{HOP[s.mode]}: {s.from} to {s.to}, {hours(s.minutes)}, {rupees(s.cost)}</div>{/each}
        {#each d.items as it}<div>{it.time} {it.name}</div>{/each}
      </td><td class="num">{rupees(est.days[i])}</td></tr>
    {/each}
    {#if home.length}<tr><th>Home</th><td>{#each home as s}<div>{HOP[s.mode]}: {s.from} to {s.to}, {hours(s.minutes)}, {rupees(s.cost)}</div>{/each}</td><td></td></tr>{/if}
  </tbody></table>
  <p class="total">Estimate {rupees(est.total)}, or {rupees(est.perPerson)} each. This is a plan, not a booking.</p>
</div>

<style>
  .ticket { display: none; }
  @media print {
    .ticket { display: block; color: #000; border: 2px solid #000; border-radius: 10px; padding: 18px 22px; font-size: 11pt; line-height: 1.35; }
    header { display: flex; justify-content: space-between; border-bottom: 2px dashed #000; padding-bottom: 6px; font-family: var(--display); font-size: 15pt; }
    h2 { font-size: 20pt; margin: 10px 0 2px; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    tr { break-inside: avoid; border-top: 1px solid #999; }
    th { text-align: left; width: 5.2rem; font-size: 14pt; }
    th small { display: block; font-size: 9pt; font-weight: 400; }
    td, th { vertical-align: top; padding: 6px 6px 6px 0; }
    .num { text-align: right; }
    .total { font-weight: 700; margin-top: 10px; }
  }
</style>
