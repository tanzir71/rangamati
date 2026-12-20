## 1. Drive the Link Road and cross Kaptai Lake

Done. Static Vite build, road and water motion at 60 Hz, cruise, touch controls, vehicles, changing at shared stops, the streaming lake, seeded hills, vegetation and pixel HUD. Opened the production build, drove and switched to a boat with no console errors.

Choices. The new public project uses tanzir71 alongside Kuakata. About me is project-specific. The original GLSL and pixel kit live in small JS modules under the strict TypeScript app. Roads are precomputed and culled separately from the terrain. Docks are simple until milestone 4. The map window follows the real map for now.

Next. Fares, people, the clock, joma and local saves.
 
## 2. Carry passengers, earn fares and pay the joma

Done. Strict TypeScript ports of the mission generator, atlas, run, calendar, comfort, random stream, offer text and saves. Start, pause, resume, replay, import past scores, export, take fares, shared rides, cargo or ferries. Stage timers, seated riders, basic boarding, days, lamp, joma, run end and text share. Built, started a run and took a ferry job without console errors.

Choices. E opens a stop with the vehicle change and jobs together. Stages count down while stopped. One representative passenger waves at pickup. The fishing module was ported early because the run imports its price calculation. The season stays visually high until milestone 7.

Next. Fuel and the route chart.
 
## 3. Track fuel, plan routes and help stranded boats

Done. Stock, hints from passengers, hold to pour, fuel cans, pushing, alternating strokes, paid assistance, the M chart with atlas distances and route lines. Fuel deliveries, tows and clinic rides enabled. Build and play check resumed a ferry with its riders, cash and diesel intact.

Choices. The line uses a local path search, while the distance label is the whole trip from the last stop. Debits are batched to avoid losing small amounts to rounding. A tow uses the last stop as its starting area. The shop will sell empty cans in milestone 4. A search currently ends near the assigned mooring.

Next. Places, tours, encounters, stores, photos and local history.
 
## 4. Add visitor tours, landmarks, shops and a postcard album

Done. Distinct site models, suspension bridge, seasonal waterfall assets, traffic, goats, waving riders, destination rings, shops, tours, the supplied lake history, photos and the persistent album. Build opened and the saved ferry played without console errors.

Choices. Traffic yields and slows the player. The seed chooses roadside meetings. Shop service happens from the vehicle. Buildings use the supplied approximate land points and a shared kit. The nine estimated positions and Dhanpata remain as delivered. Bangla and cultural review by local readers remain open as noted in open-gaps.md.

Next. Camp, dusk, lamp net and landing.
 
## 5. Camp by the shore and lift a lamp net at night

Done. Dusk, site selection, wood gathering, tent and fire, food, sleep through to dawn, shore fishing, lamp and shoal, lift, ice, falling price and landing sales. Haul enabled. Built and resumed the ferry in the browser with no console errors.

Choices. Propose the best nearby spot when the player stops. Move to another bank to change it. The boat idles in place during a cast. Net and fire audio are part of milestone 8. Closed months already hide the net.

Next. Overnight trips and guests.
 
## 6. Take visitors on overnight trips across the lake

Done. Overnight offers, road pickup, jetty swap, guides, supper, camp, guest mood, sunrise and return. The last campsite is excluded on the next trip. Guests remember the night through their tip. Build and basic play were clean.

Choices. A player arriving early can skip ahead to dusk. An unattended night gives guests a poor rest and starts the return leg. The camp herd stays at a distance and clears when the fire is tended. The broader route hazards follow in milestone 7.

Next. Year, weather, herd, endless routes and boat purchase.
 
## 7. Follow seasonal rivers, weather and herd crossings

Done. The 24-day year now changes the terrain at dawn, fog, rain, squalls, lamp fishing, fry work and seasonal sights. Four rivers continue from the seed, with persistent discovered stops and a local river chart. Upgrade boats at the two boatyards. Built and played the resumed autumn trip without console errors.

Choices. Weather and local hazards use a short warning and a single encounter at a time. A hard stand-off prevents contact with the herd. Heard, not met is available from pause. Hazard reactions, the far chart, bridge submersion and falls are simplified. Route distances stay atlas-based. The world deliberately retains the supplied scale.

Next. Audio, phone layouts, accessibility, credits, offline cache, share image and performance work.
 
## 8. Add music, offline play, phone controls and accessible settings

Done. Music and ambient sound, credits, alternate key bindings, clear type, reduced motion, text warnings, gamepad input, safe areas, phone menus and prompt, a PNG share card, cached static assets for HTTPS and three levels of instanced vegetation. Built, resumed, drove and paused with no console errors.

Changed. Suno Create reported zero monthly credits in the built-in browser. No purchase was made. Four original Web Audio tracks use slow flute, strings and drum parts with crossfades instead. Eight CC0 samples are credited, with synthesized engine, horn and animal cues. The layouts adapt the reference to the screen rather than requiring 844 by 390. Accessibility and performance still need the final checks.

Next. Milestone 9 tests, browser play, balancing and fixes.
 
