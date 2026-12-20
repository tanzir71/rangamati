# Rangamati (রাঙ্গামাটি)

A browser game: drive a hired CNG and an old engine boat around the real Kaptai Lake, carry people, find fuel, camp and fish at night, and pay the owner every dawn for as long as you can.

The name is the one on your Figma file. It lives in one constant, so it is easy to change.

## Start Codex

1. Open this folder in Codex. It reads `AGENTS.md` by itself.
2. Paste:

```
Read AGENTS.md, then handover/02-milestones.md. Build milestone 1 now and push it to main so I can play it on GitHub Pages. Then carry on through milestones 2 to 8 without stopping, pushing each one. Do not write tests or polish checks until milestone 9. After each push, tell me the link, what I can play now, and anything you changed from the handover.
```

For a long unattended run, put the same text after `/goal`.

3. After milestone 1 you can open the page and drive the Link Road to Berannye, then take a boat out from its jetty.

## See the target before any code

From this folder run `npx serve .` and open:

- `reference/ui/index.html`: all 22 game screens, 6 phone layouts and the pixel kit, as live HTML and CSS
- `reference/lookdev/index.html?shot=road`: the 3D look on the real map. Other shots: title, lake, cafe, falls, fuel, drift, dusk, camp, net, market, elephant, storm, low, bridge, far

Figma: https://www.figma.com/design/xi1GLq0z1gTv6R2rW3EWKC/Rangamati

## What is here

| Folder | What |
|---|---|
| `AGENTS.md` | Rules Codex follows |
| `handover/` | Game, milestones, world, look and UI, jobs and saves, things in the world, research, credits, open gaps |
| `public/world/` | The baked map: the lake at three water levels, hills, 51 roads, 46 places |
| `public/models/` | 79 GLB models |
| `reference/ui/` | The UI to port |
| `reference/missions/` | The endless job generator, calendar, fishing, camping, fuel and save code to port |
| `reference/lookdev/` | Terrain, water, light and fog to port |
| `handover/tools/` | Scripts that made the map, models, pictures and Figma import |

Music and sound effects are not included. Milestone 8 covers them.
