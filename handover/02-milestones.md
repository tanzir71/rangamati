# Milestones

Each milestone ends with a push to `main` and a page that plays. The owner starts playing after milestone 1. Nothing is tested properly until milestone 9; until then, only check that the build finishes and the page plays without console errors.

Do them in order. If something in a milestone fights back for long, ship the simple version, note it in `STATUS.md` and move on.

---

## 1. The Link Road and the lake

**You can now:** open the link, drive a CNG from Asambosti down the real Link Road to Berannye, step onto the boat at its jetty, and cross the lake to Shuvolong, on a laptop or a phone.

- Vite project, publishing to `/docs`, GitHub Pages on
- Port `reference/lookdev/world.js` and `far.js`. Build the ground in 160 m tiles around the player, 2 ahead, dropping old ones
- Port terrain, red shores, roads, water and light from `look.js` and `scene.js`. Trees and houses by the seeded hash in `scene.js`, with its rule that nothing hides the road or the water
- The CNG on the road and the engine boat on the water, with soft edges. E changes between them wherever a place has both
- Camera: true isometric, orthographic, 38 m of view height on the road and 58 m on the water, leaning toward the open side
- HUD: place sign, speed, fuel (full for now), chart window, money at zero, `tanziro.com`
- Keyboard, and a touch stick with a throttle button
- Cruise

## 2. People, fares and the joma

**You can now:** play a full run: carry people, earn, pay the owner at dawn, lose the keys, see your score, try again, close the tab and come back.

- Port `rng.js`, `tuning.js`, `calendar.js`, `atlas.js`, `generator.js`, `run.js`, `comfort.js`, `text.en.js`, `save.js` as they are. Do not rewrite the logic
- Offers screen, job strip, stages, timers. Play these types: fare, shared, ferry, cargo. Filter the rest out of the offers until their milestone
- People stand, wave, board, sit and get off. Faces and the tip in the HUD
- The clock, day to dusk to night to dawn, lamps. Nights pass as fast as they come for now
- The joma book, three marks, run ended and share card
- Title, new run, pause, past runs. Autosave, resume from the last point, export and import

## 3. Fuel

**You can now:** run dry on the far side of the lake, paddle to a bazar a passenger told you about, and buy diesel by the jar.

- Port `stock.js`. Tanks running down, pumps, jars, cans, hold to pour
- Out of fuel: coast, push, paddle, wave someone down, a tow
- Passengers talk. What they say, and what you have seen, goes on the chart for the day
- Chart screen: routes, real kilometres, litres needed, fuel you know of, follow a route
- Turn on `fuelrun`, `tow` and `clinic`

## 4. Visitors and the places

**You can now:** show people Shuvolong Fall, the Hanging Bridge, Berannye, Bargee and the rest, take pictures, and fill an album.

- Every place in `places.json` with its own look: cafe and cottages, bridge, falls, bazars, pumps, jetty, park, dam wall, the quiet places
- Photo spots, the picture, postcards from `cards.js`, the album
- Shops: food, wood, ice, cans, repairs, selling postcards
- Turn on `tour`
- Traffic on the roads and the lake, goats, people at the roadside, from `encounters.js`
- "About the lake" in pause: the text is in `research/about-the-lake.md`

## 5. Camp and the night net

**You can now:** choose at dusk: make a camp and keep a fire till morning, or fish by lamp and sell the catch at dawn.

- Port `camp.js` and `fishing.js`
- The dusk card, choosing a spot, pitching the tent, wood, fire, food, the sounds of the night, sleep till light
- The lamp, the ring of fish, the lift, the landing at dawn, ice and the falling price
- A fisher aboard opens the big net
- Turn on `haul`

## 6. The big overnight job

**You can now:** collect visitors by CNG, change to the boat, cross the lake, camp on an island, show them the sunrise, and bring them home for the best pay in the game.

- Turn on `overnight` with all its stages and twists: the change at the jetty, the guide, fishing for supper, the view in the morning
- Elephants near camp: keep the fire up and stay together
- A guest who is cold, hungry or delighted, and what that does to the pay
- The place moves around the map. It is never the same twice in a row

## 7. The year, the herd and the rivers that never end

**You can now:** play through a whole year, meet elephants on the Link Road, ride out a squall, pick your way over a dry lake, and follow the Karnaphuli past the edge of the map for as long as you like.

- The lake rising and falling by `level()`. Shoals, drowned trees, the bridge under water, dry and roaring falls
- Fog, squalls, rain, mud on the road, hyacinth, all twists the generator can ask for
- Elephants, with the setting that keeps them in the forest
- Closed season, and `fry`
- Past the four gates: rivers, hills, bazars, falls and camps from the seed. Found places stay on the chart
- Tour boat and speedboat at the boatyards in Reserve Bazar and Kaptai

## 8. Sound, phone and finish

**You can now:** hear it, play it comfortably on a phone, and leave it to a friend.

- Music: generate with Suno through the built-in browser. Slow instrumentals with flute, strings and hand drum: morning, road, night camp, rain. Do not name or copy a living tradition. Crossfade, never loop under 2 minutes
- Sounds from open sources, with each licence in `credits.md`: CNG two-stroke, boat diesel thump, water on the hull, rain, waterfall, frogs, owl, fire, boughs breaking, elephants far off, bazar
- Phone layouts P1 to P6, safe areas, landscape prompt
- Settings screen, colour-safe warnings, reduced motion, clear type, remapping
- Works offline after the first visit
- Share card saved as a PNG
- Detail levels and instancing up to the targets in `AGENTS.md`
- Credits screen from `credits.md`

## 9. Test everything

Now, and only now.

- Port `reference/missions/test.mjs` and run it on the TypeScript version
- Unit tests for the CNG, boats, fuel, comfort, fire, net, saves
- Playwright: open, play 60 s, reload, resume, on desktop and phone sizes
- Check each line in the list below by playing
- Fix, balance, push

### Checklist for milestone 9

| Check | Pass |
|---|---|
| Ground and water you can enter | At least 70% of the frame, averaged over 5 min on each of 10 routes |
| Distances | Reserve Bazar to Shuvolong Fall reads 11 to 12 km, to Berannye 12 km by road, to Kaptai Jetty 23 km by road |
| Every mooring | Reachable at the lowest lake. The bot found no exception in the data |
| Fairness | No hazard appears with under 3 s to react |
| First three days | A new player who camps once and drives gently pays the joma on days 1 to 3 without a red mark |
| Night net | A patient lift lands at least 5 times an early one. Engine on lands nothing |
| Elephants | Nothing in the game can hurt one or be hurt by one. The setting keeps them off the road |
| Endless | 200 jobs in a row by bot without a dead end. One hour up a far river without a seam, a gap or an empty frame |
| Same seed | The same stops, names and offers on two machines |
| Saves | Kill the tab mid-job: resume at the same place, same job, same people aboard, same money |
| Storage blocked | The game still plays and says it cannot save |
| Speed | 60 fps on a mid-range phone, targets in `AGENTS.md` |
| Watermark | On every screen, never covered |
| Browsers | Chrome, Safari, Firefox, Edge; Android Chrome, iPhone Safari |
