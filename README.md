# Rangamati · Drive the Link Road and sail Kaptai Lake

[Play Rangamati](https://tanzir71.github.io/rangamati/) in a desktop or phone browser.

Start at Asambosti in a green CNG auto-rickshaw. Follow the bends of the Link Road south to Berannye. At the jetty you can leave the CNG behind, start the engine of a wooden nouka and head north across the lake toward Shuvolong.

![A boat on Kaptai Lake in the game](public/img/bg_title.jpg)

## Controls

Steer with A and D, use W for throttle and S for reverse. Space brakes. Press Shift to cruise on a clear stretch. Stop at a jetty and press E to change vehicles or take a job. Choose 1, 2 or 3 and follow the white marker. Stop inside the destination ring until boarding or unloading finishes. Pay the joma at dawn to keep the keys. Esc pauses and saves. On a phone, drag the left stick to steer, hold Ahead to move or drag down to reverse.

## About me

I’m [Tanzir Rahman](https://tanziro.com/). I make browser games set in Bangladesh. In Rangamati I wanted to show how the same hills shape two very different journeys. On the road you follow the ridges. In a boat you look for the gap between them.

## Development

Use Node.js 22.12 or newer. Run `npm ci` and `npm run dev` locally. `npm run build` checks TypeScript and writes the static game to `docs/`. GitHub Pages serves that directory on main.

The game uses OpenStreetMap, EC JRC/Google, ESA WorldCover and Mapzen terrain data. Depths and widths are simplified for play. The map is unsuitable for navigation. See [credits and licences](handover/credits.md) and [milestone notes](handover/STATUS.md).
