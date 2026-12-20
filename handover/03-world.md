# World

The real Kaptai Lake and the hills around it, already baked. Load it, do not regenerate it. `reference/lookdev/world.js` is a working reader: port it first. Past the edges the rivers go on from the run seed, made by `reference/missions/far.js`.

## Scale

- **1 game metre = 5 real metres.** x runs east, z runs south. The map is 7,680 x 11,520 game metres: 38 x 58 real km.
- One cell is 5 game metres. `lon = 92.025 + x / 20533.69`, `lat = 22.998 - z / 22150`.
- Show players real kilometres: game metres x 5 / 1000. The speed in the HUD is game metres a second x 3.6.

| Widest stretch of open water, in game metres | Low lake | Middle | Full |
|---|---|---|---|
| Off Reserve Bazar | 570 | 593 | 739 |
| Kattali Beel | 390 | 474 | 567 |
| The gorge at Shuvolong | 14 | 24 | 44 |
| The Karnaphuli at Barkal | 20 | 32 | 36 |
| Below the dam at Kaptai | 86 | 108 | 121 |

| From | To | Game metres | Real km | Without stopping |
|---|---|---|---|---|
| Reserve Bazar | Shuvolong Fall, by water | 2,300 | 12 | 3 to 4 min |
| Reserve Bazar | Berannye, by road | 2,468 | 12 | 2 to 3 min |
| Reserve Bazar | Kaptai Jetty, by road | 4,571 | 23 | 4 to 6 min |
| Berannye | Shuvolong Fall, by water | 4,010 | 20 | 5 to 7 min |
| Reserve Bazar | Longadu, by water | 9,200 | 46 | 11 to 16 min |
| Reserve Bazar | Bara Harina, by water | 13,380 | 67 | 16 to 24 min |

## Files in `public/world`

| File | What |
|---|---|
| `water.png` | 1536 x 2304. Distance to the shore at three lake levels |
| `ground.png` | 1536 x 2304. Height, ground type, distance to the road |
| `roads.json` | 49 junctions, 51 roads, 30.4 km of game road, 4 bridges |
| `places.json` | 46 places, 4 gates, distances between everything |

### water.png

R is the full lake, G the middle, B the lowest. Metres to the shore: `(v - 128) / 2`. Over 0 is water. `shore(x, z, level)` mixes the two nearest planes, so the lake rises and falls smoothly. Sample with bilinear filtering, never as 5 m steps.

### ground.png

| Channel | Meaning |
|---|---|
| R | Height above the full lake, in metres x 6. The highest hills are pressed down to 34 m so none hides the lake |
| G | Ground type x 32: 1 forest, 2 scrub, 3 open hill and jum, 4 field, 5 town, 6 marsh |
| B | Distance to the middle of the nearest road, in metres x 4, up to 63 |

### roads.json

`nodes`: `[x, z]`. `roads`: `a` and `b` are junctions, `cls` is the OpenStreetMap class, `name`, `m` is the length, `pts` is `[x, z, height]`. The surface is 8 m wide, both lanes. `bridges`: the stretches that pass over water.

### places.json

| Field | Meaning |
|---|---|
| `moor`, `stand`, `land` | Where a boat lies, where the CNG stops, the nearest flat ground for buildings |
| `kind` | ghat, bazar, village, town, spot, stay. Past the map also fall and bay |
| `spot` | What there is to see. Only places with this can be on a tour |
| `sell` | `d` diesel and `o` octane at pump price, `j` by the jar, `f` food, `i` ice, `r` repairs, `m` fish landing |
| `water`, `roadTo` | `[place, metres]` by path search, nearest first. Water has one list for each lake level |
| `estimated` | The position is a guess. See `open-gaps.md` |

## Rules

- **The water surface is always y = 0.** When the lake is low the land stands up to 2.6 m higher instead. Boats, docks and wakes never need a new height. Docks and the bridge deck move with `lift()`.
- **Boats** go wherever `shore(x, z, level) > 1`. Depth under the keel for the HUD is `min(6, shore x .17)`. Over 4 m/s, a boat in less than 0.7 m drags, and in less than 0.4 m it runs aground: pole off with Q. Slower than that it can nose up to any bank.
- **The CNG** goes 4 m either side of a road, and up to 12 m off it at a place or on open ground, slower.
- **On foot** anywhere but deep forest, 26 m from a shore or a road. Walking is for jetties, shops, wood and camp.
- **The dam** at Kaptai is a wall. The river below it is another piece of water: the kayak point and Chitmarong are reached by road.
- **Every mooring works at the lowest lake.** Old river beds are kept open down to 9 m wide.

## Past the map

Four real rivers leave the map: Kassalong and Chengi north, Upper Karnaphuli east, Rainkhiang south. Through each gate the river goes on for ever.

- `farWater`, `farHeight` and `farType` answer for any point. `farSite(gate, i, seed)` gives stop number i: a village, a bazar, a fall, a place to stay or an open bay, about every 820 m. Every fourth stop is a bazar with fuel.
- The first 90 m mix the real map into the made one, so there is no seam. `world.js` does this already.
- The names are invented. Never add an invented place inside the real map, and never claim a far place is real. One exception is already there: Dhanpata, a stop on a real arm of the lake.
- Roads stop at the edge with a bend and a milestone: "Road closed ahead". Only rivers go on.

## Filling the land

Nothing on land is stored. Place props by a hash of cell position and ground type, as `reference/lookdev/scene.js` does, so every player sees the same trees. Keep `hides()`: a prop may not stand where it would cover the road or the water from the camera.
