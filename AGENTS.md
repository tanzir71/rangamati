# Rangamati: rules for Codex

Build a browser game from the files in this folder. Read `handover/02-milestones.md` first, then the other handover files as each milestone needs them.

## Must hold at all times

- **Runs fully in the browser.** Static files only. No server, login, install, database or paid service. It must work from GitHub Pages in a subfolder.
- **Build first, test last.** Every milestone but the last is for building. Do not write unit tests, end-to-end tests, screenshot checks or benchmarks before then. Before each push, only confirm that the build finishes and the page opens and plays without console errors.
- **Always playable.** Every push to `main` is a game the owner can open and play. Hide a half-built screen until it works.
- **Keep going.** Do not stop to ask. Take the simplest reading, write it in `handover/STATUS.md`, and carry on.
- Show a small `tanziro.com` link in the bottom right corner on every screen, always, including menus, pause and the share card. Style: `.mark` in `reference/ui/pixel.css`.

## Stack

- Vite, TypeScript (strict), Three.js 0.187.0 pinned, `WebGLRenderer` with GLSL. No WebGPU, no physics library, no UI framework.
- DOM and CSS for all UI. Port `reference/ui`. Do not draw UI in WebGL.
- Custom motion at a fixed 60 Hz step, with drawing interpolated between steps.
- `src/sim` and `src/jobs` never import Three.js, so they can be saved, resumed and tested.
- Every number a designer may change goes in `src/tuning.ts`, with the unit in the name. `reference/missions/tuning.js` is the start of it.

```
src/main.ts     boot, loop, screens
src/tuning.ts   all numbers
src/sim/        CNG, boats, traffic, herd, fire, net, weather
src/jobs/       port of reference/missions
src/world/      loading and lookup: port of reference/lookdev/world.js
src/render/     terrain, water, props, people, light, fog, camera
src/ui/         pixel kit, HUD, screens, text.en.ts
src/audio/
public/         world data and models, loaded at run time
```

## Publishing

- Build into `/docs` on `main` with `base: './'` and an empty `docs/.nojekyll`. GitHub Pages serves `main` + `/docs`.
- Push straight to `main` after every milestone, and more often if the page still plays. Never use GitHub Actions.
- Keep the handover files out of `/docs`.

## Look

- World: flat-shaded low poly, vertex colours, one shared material, calm natural colours, red earth shores, no texture images. Port the colours and shaders from `reference/lookdev/look.js` as they are.
- UI: pixel art. One UI pixel is 2 CSS px. Only the type sizes in `pixel.css`. Stepped corners, no rounded corners, no blur, no gradients, no italics. Panels stay small and hug their content. Text is centred on the visible face of its panel.
- Green marks the one main action on a screen. Red means trouble only. The woven edge never appears in play.
- Do not add decoration, extra colours or glow.

## The world must feel big

- At least 70% of the frame must be ground or water the player can enter, in normal play. Lean the camera toward the open side.
- The map is final. Do not scale it, narrow the roads or invent places inside it.
- The lake never ends. Past the four gates, `far.js` makes the rivers from the run seed. Never show an edge or an empty frame.

## People, animals and places

- Nobody is hurt, on the road, on the water or by an elephant. No blood, no bodies, no crash animation with people in it.
- No soldiers, checkpoints, police, gangs, parties, flags or politics, not even in the background.
- Rajban Vihara and Chitmarong are quiet places: engine off at the gate, no horn, no jobs that make a joke of them, no monks as passengers.
- Hill people are drivers, fishers, growers, teachers and guides with names, never scenery. Do not write accents or broken English.
- Elephants are never chased, fed, honked at or lit up for points.

## Performance targets (checked in the last milestone, but build with them in mind)

- Phone: 60 fps, at most 120 draw calls and 200k triangles. Laptop: 250 calls, 600k triangles.
- Instance everything that repeats. Three detail levels for trees and houses. Pool wakes, splashes and sparks. Nothing allocates per frame.
- First playable view within 5 MB.

## Known traps

- The water surface is always y = 0. A low lake lifts the land instead. Use `land()`, never a moving water plane.
- Read `water.png` and `ground.png` with colour management off (`colorSpace: 'srgb'`, no premultiply), or the shore moves.
- Distances between places come from `places.json` and `atlas.js`. Do not measure them in a straight line.
- Show players real kilometres: game metres x 5 / 1000.
- Use `THREE.Timer`, not `Clock`; `PCFShadowMap`, not the soft variant.
- Models have the front at +Z and the origin where they touch the ground or the water.

## Keep this file current

Write `handover/STATUS.md` after every milestone: done, changed from the plan, next. If you resume after a break, read it first.
