# Endless jobs and saves

Port `reference/missions` to TypeScript without changing its logic. It has no dependencies and no browser calls except in `save.js`.

| File | What |
|---|---|
| `rng.js` | Seeded random numbers |
| `tuning.js` | Every number |
| `calendar.js` | The year: lake level, season, closed months, moon, weather, the clock |
| `atlas.js` | Every place and how far apart they are, by road and by water at each lake level, real and endless |
| `far.js` | The rivers past the map |
| `generator.js` | Makes three offers for any place, for ever |
| `run.js` | Takes a job through its stages, pays, sells, buys, the dawn, the end |
| `stock.js` | Who has fuel today, and what passengers say |
| `encounters.js` | What is on each stretch of road or water at this hour |
| `comfort.js`, `fishing.js`, `camp.js`, `cards.js` | Passengers, the night net, the camp, postcards |
| `text.en.js` | The words on an offer |
| `save.js` | Autosave, resume, past runs, export |
| `test.mjs` | The last milestone |

The bot checked 17,568 offers at 5,520 places and times and played about 14,500 jobs, 3,000 of them in one run of 733 days. It was never stuck, never sent to a place the lake had cut off, never asked to fish in the closed months or to visit a bridge under water. A careful bot lasts 42 to 68 days, a careless one 8 to 31. **No person has played any of it.** How long a run feels, and whether the joma bites at the right time, is untested.

## How a job is made

Seed + job number + place + day + slot gives the same offer every time. So a resumed run, or a friend typing the same seed, gets the same jobs.

1. Pick a type that suits the slot: calm, fair or bold. Recent types are rare.
2. Pick places the vehicle standing here can reach at today's lake level, not visited lately.
3. Add up to three twists that fit the season, the hour and the heat.
4. Check time, distance, seats and litres. Any failure, try again.

Heat climbs quickly at first and flattens: 1.0 at the start, 2.0 by job 10, 2.7 by job 30, never over 4.2. Every fifth job is easier. Time slack never goes under 1.35.

| Type | Shape | From job | About |
|---|---|---|---|
| `fare` | People by CNG | 0 | 2.5 min |
| `shared` | A shared CNG: 2 or 3 stops, people on and off | 1 | 3 min |
| `ferry` | Villagers by boat | 0 | 3.5 min |
| `cargo` | Pineapples, bamboo, rice, cloth, by boat | 0 | 3.5 min |
| `tour` | Visitors to 1 to 3 places and back | 0 | 6 min |
| `fuelrun` | Cans to a dry bazar, which stays open 3 days | 2 | 3.5 min |
| `clinic` | A patient: fast, no bumps, against the clock | 3 | 3.5 min |
| `tow` | Find a boat adrift, bring it in | 3 | 6.5 min |
| `haul` | Night net with a fisher. From 14:00, not in the closed months | 1 | 7 min |
| `fry` | Baby fish to let go. Closed months only | 0 | 6.5 min |
| `overnight` | **The big one.** Visitors, a wild camp, fire, sunrise, home. Offered 11:00 to 17:00 | 1 | 9 min |

The bold offer is `overnight` whenever one can be made. Its camp never repeats any of the last three areas unless nothing else is in reach.

**Twists:** fog, squall, mud on the road, elephants, hyacinth, shoals, nets out, market day, a carsick guest, no diesel on the way.

## Stages

| `kind` | Done when |
|---|---|
| `board` | Stopped inside the ring, everyone has stepped in |
| `load` | Stopped inside the ring, goods on: about 10 s |
| `reach` | Stopped inside the ring, someone off or on |
| `view` | Engine off inside the ring, or drifting, for 16 s. The picture counts |
| `swap` | At a place with both a road and a jetty, everyone has changed to the other vehicle |
| `fish` | The kilos in `p.kg` are in the boat, or dawn has come |
| `camp` | A tent and a fire, and first light |
| `find` | Within 25 m of the boat. It is somewhere inside `radiusM`: its people wave, and shine a torch at night |
| `tow` | Line on |
| `release` | Engine off, lid up, 12 s |
| `deliver` | Stopped inside the ring, all off. The job pays |

## Money

| For | Tk |
|---|---|
| By road | 50 + 150 for each 1,000 game metres |
| By water | 90 + 270 for each 1,000 game metres |
| A night with guests | 420 + 260 a person |
| A photo spot | 90 |
| Heat | + 18% for each step over 1 |
| Tip | Up to 40%, by comfort. None if late |
| Late | The job pays 60% |
| Small fish | 95 a kilo. A big rui 260 |
| A new postcard | 120, once |

`haul` already pays for the fisher's half and yours, so that catch does not go into `run.fish`. Anything over the target does, and half of it is yours.

## The other vehicle

It stays where you left it. A helper brings it to any place with both a road and a jetty for Tk 60 plus 40 for each 1,000 game metres: `act.send`.

## Saves

In this browser's local storage only. Nothing leaves the device.

- **Autosave** every 20 s, at every stop and stage change, at dawn, and when the tab is hidden or closed.
- **Two slots in turn**, each with a checksum. If the newest is damaged, the other is used.
- **Resume** puts you back at the same spot, job, stage, people, fuel, hour and money. If you were in a squall or near the herd, you start from `safePose`, the last quiet spot, updated every few seconds.
- **Past runs:** the best 50. "Replay this seed" starts the same run again. Postcards are kept in settings, across runs.
- **Export and import** as one line of text, or a file. Import only ever adds past runs.
- If storage is blocked or full the game still plays, and the title screen says it cannot save.
- Safari clears a site's storage after seven days of browser use without a visit. Say so next to Export, and offer Export after a new best.
