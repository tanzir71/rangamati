# Look and UI

Two layers that stay separate: a calm low-poly world, and a crisp pixel-art interface on top.

Figma: https://www.figma.com/design/xi1GLq0z1gTv6R2rW3EWKC/Rangamati

| Figma page | What |
|---|---|
| [Screens](https://www.figma.com/design/xi1GLq0z1gTv6R2rW3EWKC/Rangamati?node-id=0-1) | 22 screens at 1440 x 810 |
| [Phone](https://www.figma.com/design/xi1GLq0z1gTv6R2rW3EWKC/Rangamati?node-id=4-25) | 6 layouts at 844 x 390 |
| [Pixel kit](https://www.figma.com/design/xi1GLq0z1gTv6R2rW3EWKC/Rangamati?node-id=4-26) | Colour, type, panels, buttons, HUD parts, icons, sprites. Buttons, HUD parts and icons are components |

The same screens are live HTML in `reference/ui`. **Where Figma and the HTML differ, follow the HTML.** PNGs are in `handover/screens`.

## The pixel UI

Port `pixel.css`, `pixel.js`, `parts.js`, `icons.js` and `logo.js`. Take markup from `screens.js`.

- **Grid.** One UI pixel is 2 CSS px. On screens under 900 px wide, keep 2 px and use the phone layouts. Over 2,200 px wide, scale the whole UI by 1.5 or 2, nothing between.
- **Size.** Panels hug their content. Make room by cutting words, not by growing the panel. In play the HUD is four small corner pieces and one strip, nothing else.
- **Type.** Jersey 10 at 18.667 for detail, 37.333 for scores and card titles, 56 for page titles, 74.667 for the final score. Jersey 15 at 27 px for names, labels and buttons. These sizes land on whole pixels. Use no others.
- **Bangla.** `bangla()` draws Anek Bangla Bold at 14, 18 or 20 px, keeps only solid pixels and scales them up. Cache the result per string. Always set `aria-label`.
- **Panels.** `panelCss()` gives nine 9-slice borders: ink, paper, line, pick, slot, go, lamp, red, lake. Generate once at start. The frame is drawn 12 px deep and takes 8 px of layout.
- **Vertical centring.** Centre text on the face you can see. Flat panels (ink, line, pick, slot) get equal padding above and below. Bevelled ones (paper, go, lamp, red, lake) get 4 px more below, because the lip eats 4 px. `pd()` in `parts.js` does this. Put text in a flex row, never as bare inline text, or the browser adds stray line height.
- **Buttons, chips and one-line tags** are 38 to 42 px high. A small good thing, like `+5 Smooth bend`, is an ink tag for about a second, not a banner.
- **The day line** under the place name has one mark an hour: sky blue before noon, lamp yellow to sunset, dark for the night, white for now.
- **The woven edge** is `weave()`. Title, joma book, share card and menus only. It is an invented pattern on a loom grid, not a copy of a real cloth. Keep it invented.
- **Icons** are 24 px, drawn on a 12 by 12 grid. Pickers may use 48 px.
- **Sprites** are made from the 3D models and always shown at their own size, so one sprite pixel is 2 px. Never scale them. `v_` for lists, `big_` for cards, `face_` for the HUD, `person_` for the picker, `i_` for goods. If a model changes, run `handover/tools/ui/art.py`.
- **Chart.** `chart.png` is 768 x 1152, shown at 2x with `image-rendering: pixelated`: 1 chart pixel is 10 game metres, 50 real ones. It shows all three lake levels. The chart window cuts 124 px from it. Past the map, draw the same colours from `far.js`, as `handover/tools/ui/far-mini.mjs` does.
- **Postcards** `pc_*.png` are 116 x 76 sprites shown at 2x. In the game, make a new one from the frame the player took: shrink to 116 x 76, 26 colours.
- **Motion.** Steps, not easing: 2 to 4 frames for a press, a blink or a panel opening. Numbers count up in steps.
- **Clear type.** A setting that swaps the pixel fonts for Anek Bangla at 16 px and up, for anyone who finds pixel type hard to read.

| Colour | Hex | Use |
|---|---|---|
| ink | #171A2B | Panels, outlines |
| raise | #2A3150 | Insets |
| paper | #EFECE1 | Cards, main text |
| shade | #C8C3B0 | Lower edge of paper |
| muted | #A9AFC8 | Second text on ink |
| muted on paper | #585D78 | Second text on paper |
| go | #4FB477 | The one main action. The green of the CNG |
| lamp | #F0B840 | Names, money, people, night lamps |
| red | #D64532 | Trouble only: a red mark, an empty tank, the herd |
| lake | #2B7386 | Water on the chart, things done |
| sky | #74B7D6 | Morning, cool accents |
| weave | #A82F3A | The woven edge only |

**Watermark.** `tanziro.com` in the bottom right of every screen, 24 px from the side and 12 px from the bottom, 80% opacity with a faint dark edge so it reads on any ground. It links to https://tanziro.com. The chart window sits above it.

## The 3D world

Port from `reference/lookdev`: `look.js` holds the ground colours, six moods (day, dawn, dusk, fog, night, storm), the fog, the lamp and the water shader. `scene.js` puts a frame together. `shots.js` sets up the 16 pictures.

- Camera: orthographic, offset (1, 1, 1), looking toward -x and -z. View height 38 m on the road, 58 m on the water, 29 m in camp, 36 m with the net, 80 m in cruise on open water. The player sits away from the nearer edge so the frame fills with open ground.
- One sun, one shadow map that follows the camera and snaps to its texels. At night the moon is the sun.
- Fog is a ring on the ground around the player, not depth fog.
- **Red earth is the signature.** It shows on the dry ring between the low and the full lake, on road cuts and on steep slopes. In the monsoon it nearly goes. In April it is everywhere.
- Water: soft flat facets, two thin shoreline lines, glints. No mirror, no texture. Browner in the monsoon: `#6a958f`.
- Night is blue, not black. Every lamp is a warm pool on the ground: CNG, jar stalls, cafes, lamp boats, the fire.
- Wakes are fading ribbons. Length shows speed, bend shows slip.

### Models

79 GLBs in `public/models`, 43,527 triangles, 3.3 MB, listed in `manifest.json` with sizes and socket names.

- One double-sided vertex-colour material with shading baked in. Keep it to one material.
- Sockets: `seat`, `pass_0..5`, `cargo_0..2`, `crew`, `mate`, `net`, `lamp`, `light`, `tail`, `exhaust`, `smoke`, `wake_l`, `wake_r`, `mooring`, `board`, `keeper`, `table_0..1`, `jar`, `stove`, `spray`, `photo`, `cable_l`, `cable_r`.
- People have parts to pose: `torso`, `head`, `arm_l`, `arm_r`, `leg_l`, `leg_r`; show either `lower_stand` or `lower_sit`; swap the hats. `shots.js` has poses for driving, riding, rowing and waving.
- `hanging_span` and `hanging_tower` build the bridge at its real place and width. See `hanging()` in `shots.js`.
- New models: add to `handover/tools/models/hill.py` in the same style and run `build_assets.py`.

The look reference is not optimised. Treat it as the picture to match, not the way to draw it.
