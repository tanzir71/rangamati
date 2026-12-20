# The game

You hire a CNG and an old engine boat in Rangamati. Every dawn the owner wants his day's hire, the joma. You carry people, show visitors around, haul cargo, camp and fish to pay it. The joma goes up a little each day. Miss it three times and the keys go back: the run is over.

There is no villain. What is in the way is distance, fuel, weather, dark and the next dawn.

## The loop

1. **Stop at a stand or a jetty.** Three offers: calm, fair, bold. New ones after every job. "Ask around" deals three more and costs 10 minutes of the day.
2. **Drive or steer.** Smooth driving keeps people happy and sets the tip. The CNG belongs to the road, the boat to the water. Change at any place with both.
3. **Find fuel.** Pumps are few. Bazars sell it by the jar, at a higher price, until they run out. Passengers tell you who has some.
4. **When the light goes, choose.** Camp and rest, fish with a lamp to make up what is missing, or drive home in the dark.
5. **Dawn.** Sell the fish, pay the joma, go again.

Nobody has to take a job: the whole lake is open, and the rivers never end.

## Controls

| Action | Keyboard | Touch | Gamepad |
|---|---|---|---|
| Steer | A D or left, right | Left stick | Left stick |
| Throttle, reverse | W S | Right button, hold; drag down to reverse | Triggers |
| Brake, ease off | Space | Brake button | A |
| Cruise | Shift | Double tap throttle | B |
| Stop here, moor, take, buy | E | Button appears | X |
| Choose an offer | 1 2 3 | Tap | D-pad |
| Ask around | R | Button | Y |
| Paddle, when dry | A D in turn | Tap left, right | Bumpers |
| Wave someone down, when dry | H | Button appears | Y |
| Pole off a shoal | Q | Button appears | Right bumper |
| Bail, in a squall | Space | Button appears | A |
| Lift the net | Space | Big button | A |
| Feed the fire, fish from shore, sleep | E, F, Z | Buttons | X, Y, B |
| Lamp | L | Button at night | D-pad up |
| Engine off, on | O | Hold throttle down at a stop | D-pad down |
| Horn | G | Button | Left bumper |
| Take the picture | Hold C | Hold camera button | Hold right stick |
| Chart | M | Tap chart window | Menu |
| Pause | Esc | Pause button | Start |

**Two speeds.** Below cruise you can stop for anything. Cruise is for open road and open water: hold a straight line for 1.5 s with nothing inside 120 m and it eases in. It drops out near bends, traffic, shores, people and stops.

## People aboard

`comfort.js` keeps one number from 0 to 1. Braking over 0.28 g, turning over 0.32 g, bumps and the horn take it down fast. Smooth driving brings it up slowly. It sets the tip, up to 40% of the fare, and the face in the HUD: happy, fine, uneasy, angry. A patient feels everything 1.6 times as much. A clean bend or a soft stop shows `+5 Smooth bend` for a second.

**People talk.** On every trip with someone aboard for over 40 s, one of them says one true thing, from `rumour()` in `stock.js`: who has diesel today, or who ran out. It goes on the chart for that day. This is the main way to find fuel.

## What a pickup changes

| Aboard | What you can do now |
|---|---|
| A fisher | The big net over deep water: half as many fish again, and the catch is shared |
| A guide | The old river bed, shoals and hidden falls show on the chart |
| Visitors with a camera | Photo spots light up. The fare already counts Tk 90 for each. A picture held steady for 2 s may be a new postcard |
| Fuel cans | They are the cargo, but a dry bazar you fill stays open for 3 days, for you too |
| Baby fish | The tanks warm up if you idle: keep moving, then let them go with the engine off |

Each one ends when that person or thing leaves.

## Fuel

| | CNG | Engine boat |
|---|---|---|
| Runs on | Octane | Diesel |
| Tank | 4 l | 9 l |
| A full tank goes | 44 km | 50 km |
| Price at a pump or big ghat | Tk 165 | Tk 135 |
| Price by the jar | About Tk 206 | About Tk 169 |

Distances are real kilometres. `stock.js` decides every day, for every place, what is left and at what price. A bazar has 2 to 9 litres, or none. A pump is dry about one day in seventeen. Filling up is hold to pour while parked, never a menu inside a menu. Up to 4 cans of 5 litres can ride along, and give way to cargo and passengers.

**Dry.** The CNG coasts, then you push it at 1.2 m/s, or wave down another driver who sells you 1 litre at Tk 220. The boat drifts: paddle at up to 2.1 m/s by keeping the stroke, or wave for a tow to the nearest ghat, Tk 200 to 400. A dry tank costs time and mood. It never ends a run.

## Camping

Any flat shore will do, and 14 places are made for it. `camp.js` judges the spot and names the one thing wrong with it: slope, water coming up, wind, elephants about, too far from the boat.

- **Fire.** One bundle of wood burns 3 hours. Gather it by day at the edge of the forest, 6 s a bundle, or buy it for Tk 40.
- **Food.** One meal feeds two.
- **Night.** Feed the fire when it drops. Sounds come out of the dark: boughs, an owl, a boat far off. If elephants are near, keep the fire up and stay together, and they pass.
- **Morning.** A good night makes people easier and your hands steadier all the next day. A bad one leaves the guests at a third of their mood.

Sleeping jumps to first light and saves.

## Fishing at night

Lamp on, engine off, wait. The shoal gathers under the light over 26 to 44 s, thins again, and breathes in and out every 5 to 6 s. Lift when it is tight. `fishing.js` does the sums: lifting on a loose shoal lands a third of it, noise scatters it, and a perfect lift may bring up a big rui. A new moon brings twice the fish of a full one. Sell before the sun is high: the price falls 22% an hour, or 8% with ice.

**Closed months.** From late April to about 10 August the fish breed, and nobody may net them. The net is put away, and the fisheries office pays you to carry baby fish out instead.

## The dawn

At 6:00 the owner writes in his book.

- **Joma:** Tk 700 the first day, 990 on the fourth, 1,680 on the eleventh, never over 9,000.
- **Paid:** go on. Pay one day extra and a red mark goes.
- **Short:** he takes nothing, adds a red mark, and lets you keep driving.
- **Three red marks:** the keys go back. Final score is all the taka you earned, with days, jobs, people, kilos and postcards beside it.

He is fair and a little funny, never a threat. If you are far away at dawn he rings you.

## The year

A year is 24 days, so each day is half a month. A run starts in early November unless the player picks another season.

| Season | Days of the year | The lake | What changes |
|---|---|---|---|
| Winter, December to February | 0 to 5 | Falling | Fog until nine. Most visitors, best pay |
| Dry months, March to May | 6 to 11 | Lowest in mid May | Shoals and drowned trees. Big launches stop, so small boats get their people. Afternoon squalls. Falls are dry |
| Monsoon, June to August | 12 to 17 | Rising fast | Falls roar. Mud on the Link Road. Rain. No fishing until 10 August |
| Autumn, September to November | 18 to 23 | Full | The Hanging Bridge goes under. Open water everywhere. Best fishing |

A day lasts 13.5 minutes and a night 5.3.

## Elephants

Wild elephants cross the Link Road and the Kaptai road from dusk to early morning. Boughs on the road and other drivers waiting show first. Stop 40 m away, lamp down, engine off, wait one to three minutes. Or back up and go round by water. Horn or high lamps make the herd turn toward you: you are pushed back 60 m and the passengers are frightened. Nobody and nothing is ever hurt. "Heard, not met" in settings keeps them in the forest: you hear them and wait for a few seconds.

## Postcards

27 moments on the real map, and more past it. `cards.js` says what counts: Shuvolong in flood, the Hanging Bridge under water, the lamp boats on a new moon. Stop the engine, hold C. A new one pays Tk 120 once at any bazar, and stays in the album across runs.

## Language

Place names in Bangla with the Latin name beside them. English for everything else at first, Bangla strings in `text.bn.ts` once a reader has checked them.
