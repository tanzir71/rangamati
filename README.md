# Rangamati · Drive the Link Road and explore Kaptai Lake

[Play Rangamati](https://tanzir71.github.io/rangamati/) in a desktop or phone browser.

Start at Asambosti in a green CNG auto-rickshaw. Follow the bends of the Link Road south to Berannye. At the jetty you can leave the CNG behind, start the engine of a wooden nouka and head north across the lake toward Shuvolong.

![A boat on Kaptai Lake in the game](public/img/bg_title.jpg)

You rent both vehicles. At dawn the owner collects the **joma**, the daily hire. It starts at Tk 700 and rises each day. Three missed payments end the run. A smooth ride earns better tips. If you come up short at dusk, you can fish by lamplight and sell the catch at a landing.

There are eleven kinds of work, from a school run to an overnight trip with visitors. Travel beyond the mapped lake to find new river stops. Enter the same run seed and starting season to get the same first offers. Saves and the postcard album stay in your browser. After the first visit finishes caching, the game also works offline.

## Controls

Steer with A and D, use W for throttle and S for reverse. Space brakes. Press Shift to cruise on a clear stretch. Stop at a jetty and press E to change vehicles or take a job. Choose 1, 2 or 3 and follow the gold line on the small map. Stop inside the destination ring until boarding or unloading finishes. Pay the joma at dawn to keep the keys. Esc pauses and saves. On a phone, drag the left stick to steer, hold Ahead to move or drag down to reverse.

Press M or tap the chart to compare routes, fuel estimates and stops. O switches off the engine. Hold C for a photo. At dusk, T opens camp. E adds wood and Z sleeps until dawn. In fishing season, stop the boat at night and press F to set the net. Wait for the fish to gather before pressing Space to lift it.

## About me

I’m [Tanzir Rahman](https://tanziro.com/). I make browser games set in Bangladesh. In Rangamati I wanted to show how the same hills shape two very different journeys. On the road you follow the ridges. In a boat you look for the gap between them.

## Development

Use Node.js 22.12 or newer. Run `npm ci` and `npm run dev` locally. `npm run build` checks TypeScript and writes the static game to `docs/`. GitHub Pages serves that directory on main.

Run `npm test` for the mission, simulation and route checks. For browser checks, build the game, run `npm run preview -- --port 4248` in one terminal and run `npm run test:play` and `npm run test:stages` in another. They use Chrome. You can also run `node tests/play.mjs msedge firefox webkit` with Edge and the Playwright browsers installed.

The game uses OpenStreetMap, EC JRC/Google, ESA WorldCover and Mapzen terrain data. Depths and widths are simplified for play. The map is unsuitable for navigation. See [credits and licences](handover/credits.md) and [milestone notes](handover/STATUS.md).
