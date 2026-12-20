# Vehicles, people and what is in the way

Starting numbers, not playtested. Jobs use the copy in `reference/missions/tuning.js`.

## What you can drive

| Name | Model | Speed m/s | Cruise m/s | Turn deg/s | To 90% s | Seats | Load kg | Price | One thing about it |
|---|---|---|---|---|---|---|---|---|---|
| CNG | cng | 13 | 18 | 95 | 1.6 | 3 | 120 | Hired | The only town transport. Leans and hops on rough road |
| Engine boat | engine_nouka | 9 | 14 | 70 | 1.8 | 6 | 900 | Hired | Goes anywhere, even in April |
| Tour boat | tour_boat | 10 | 15 | 55 | 2.4 | 12 | 700 | Tk 14,000 | Roof and railings: guests are 20% happier. Drags in 0.9 m |
| Speedboat | speedboat | 17 | 24 | 95 | 1.2 | 5 | 150 | Tk 26,000 | Fast, slides, drinks 3.5 times the diesel |
| Kayak | kayak | 2.6 | - | 90 | 1 | 1 | 0 | Tk 100 an hour | Silent. At Bargee, Berannye and the Kaptai kayak point. For the fun of it |

Seats are people on a job. Buying a boat gives the old one back. The joma stays the same.

## How the CNG moves

A three-wheeler on a hill road: light, tippy, honest.

- Thrust toward the chosen speed with the time in the table. Uphill takes off up to 25%, downhill adds 15%.
- Steering turns the heading at full rate from 20% speed. Over 0.45 g sideways it lifts a wheel and slides wide; it never rolls over.
- Brakes: 6 m/s², 3.5 on mud or wet road.
- The road is 8 m wide, both lanes. Off it the ground holds you to 4 m/s. A slope over 0.9 stops you softly.
- A knock at under 4 m/s is a scrape: mood drops, nothing else. Faster is a bump: 1 s of no throttle, mood, and Tk 40 to mend. Nobody is hurt.
- Keep left. Horns are normal in town, and wrong at the quiet places and near elephants.

## How a boat moves

Position, heading, speed and sideways slip on a flat plane. Bob and roll are for show.

- Thrust with the time in the table. Coasting takes about twice as long.
- Full turn rate from 30% speed, 40% of it at a standstill. Slip dies at 2.5 per second, 1.6 for the speedboat, so it slides.
- Hull: a scrape costs .03, a crash over 60% speed .18, then 1 s without damage. Under .3 it leaks and speed drops by a third. At 0 you are towed to the nearest jetty, the job is lost and repairs are due. The run goes on.
- Shores and shoals stop you softly. Reverse always works.

## What is in the way

Port `encounters.js`: the stretch, the day and the hour decide, so the same stretch has the same thing if you turn around.

**Fairness rule.** Everything can be seen for at least 3 seconds at your closing speed. Place the clear lane first, then the thing.

| On the road | When | What it does | How you see it coming |
|---|---|---|---|
| Elephants | Dusk to early morning, Link Road and Kaptai road. More from April to May, and in November | Wait 1 to 3 min, or turn back | Boughs on the road 60 m before, other drivers stopped with lamps down, birds lift |
| Mud slip | Monsoon | One lane, slippery | Red mud on the asphalt 40 m before |
| Bus round a bend | Day | Holds the middle of the road | Horn and lamps before the bend |
| Goats | Day | Slow down | Bell, then the goats |
| Someone waving | Day | A short extra fare, if a seat is free | Hand up, lamp tag |
| A CNG out of octane | Day | Give a litre, get one back another day | Driver beside it, bonnet up |
| Bazar on market day | Morning | Crowd walks in the road | Stalls, people, voices |

| On the water | When | What it does | How you see it coming |
|---|---|---|---|
| Hyacinth | All year, thick in autumn | Halves your speed | Green mats, drifting |
| Nets with floats | Dusk to dawn, not in the closed months | Fouls the propeller: hold to cut free, 4 s, and Tk 100 to the owner | Row of floats, a lamp at each end |
| Bamboo raft under tow | Day | Slow wall 40 m long | Long and pale, a man with a pole at each end |
| Drowned trees | Dry months, near shore | Knock | Grey stumps, birds standing |
| Shoals | Dry months | Grounding | Pale water. With a guide, marked on the chart |
| Launch wash | When launches run | Roll: meet it bow on | White line 80 m out |
| Squall | April to June, afternoon | Pushes you sideways for about a minute. Side on, water comes in | Dark line on the water and a drop in light 20 s before |
| Fog | Winter, until nine | You see 34 m | Forecast at dawn |
| A boat adrift | Day | Tow it, Tk 200 to 400 | People waving |

**Squall.** Bow within 30 degrees of the wind and no water comes in. Side on, 6% a second. Bail with Space: 9% a second, throttle closed. Full is a swamped boat: you are towed in, wet and cross, and the job is lost.

## The herd

`elephant` and `elephant_calf`, 2 to 6 animals. They walk at 1.1 m/s from one side of the road to the other, stop, look, go on. Their mood is one number:

| What you do | Mood |
|---|---|
| Stopped over 40 m away, lamp down, engine off | Falls: they cross in 60 to 90 s |
| Engine running | Slow: up to 180 s |
| Closer than 25 m, horn, lamp on high | Rises. At the top the first one turns, spreads its ears and takes ten steps toward you. The CNG rolls back 60 m by itself and the crossing starts again |

Never let the player touch one. Never score it. In life people are killed on this road, so the scene is careful, not comic.

## Traffic

| Where | What | How many at once |
|---|---|---|
| Town roads | CNG, jeep, bus, people on foot | 10 |
| Link Road, Kaptai road | CNG, bus, jeep | 3 |
| Lake off town | Tour boats, engine boats, dingis, one launch | 12 |
| Kattali at night | Lamp boats | 6 to 10 |
| Far rivers | Dingi, engine boat | 1 or 2 |

Spawn 30 m outside the view, remove at 80 m outside. Never spawn inside the view. Buses and launches hold their course. Small ones move aside.

## Who you meet

| Model | Who |
|---|---|
| driver, driver_woman | The player, and other drivers |
| hill_woman, hill_man | Villagers, sellers, guides. Pinon and khadi, shirt and lungi |
| student | Students, clerks, nurses |
| tourist, tourist_2 | Visitors |
| net_man | Fishers |

Vary them by colour, not by exaggeration. Names come in a short list from all the peoples of the district, and no job makes fun of anyone.
