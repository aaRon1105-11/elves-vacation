# Elves' Vacation

The workshop is shut and Santa's elves have taken a train to see India. You can plan the same kind of trip.

A travel planning website for the "Elves' Vacation" problem statement: plan trips, build a day by day itinerary and estimate the cost in rupees.

**Open it:** https://aaron1105-11.github.io/elves-vacation/ (the realistic version is at [/real](https://aaron1105-11.github.io/elves-vacation/real))

## What it does

- **By cost:** give a budget, and see which trips fit it.
- **By destination:** pick places on a map of India, and put them in the shortest order.
- **Itinerary:** each day is a coach of the train. Add, move and remove stops, or type your own.
- **Travel:** compare train, bus, cab and flight for every stretch, with links to IRCTC and to food delivery on the train.
- **Cost:** travel, rooms, food, local rides and entry fees, with a signal that turns red when you go over budget.
- **Share and print:** send the plan as a link, or print it as a ticket.
- **The journey:** scroll on a computer, or swipe the top strip on a phone, and the elves go from the Himalaya to Kanyakumari by train, bus, auto, boat and on foot. Switch to Plane and the ground drops away, and the fares follow.
- **Two looks:** a drawn version and a realistic one, with a button to go from one to the other.

It covers 25 places and 195 stops, 193 of them with a photo. Trips are kept in your browser. There is no login and no server.

## Run it

```
npm install
npm run dev
```

`npm run build` makes the static site in `dist`. `npm test` checks the cost and route sums. `node scripts/walk.mjs <address>` goes through the whole site on a phone and a computer: every button, a trip from start to share link, the printed ticket, accessibility and dead links.

## Where the numbers come from

Train fares are read off 22 real trains. Flights use IndiGo's published yield, and autos use the official city fares. The Prices page lists every source. All totals are estimates, so check the fare before you pay.

India outline: DataMeet, following the Survey of India. Photos of the stops: Wikimedia Commons, credited on the photo page. Built with Astro and Svelte.
