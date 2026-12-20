// Reads the real map (public/world) and joins the endless lake to it. Everything else asks these functions, never the files.
import { MAP, outside, farWater, farHeight, farType, noise, hash, step, seedOf } from '../missions/far.js';
export { MAP, noise, hash, step, seedOf };
const CW = 1536, CH = 2304, CELL = 5; let water, ground; export let roads, places, gates;
async function pixels(url) { const im = new Image(); im.src = url; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' }); x.drawImage(im, 0, 0); return x.getImageData(0, 0, im.width, im.height).data; }
export async function loadWorld(base) { [water, ground] = await Promise.all([pixels(base + 'water.png'), pixels(base + 'ground.png')]); roads = await (await fetch(base + 'roads.json')).json(); const p = await (await fetch(base + 'places.json')).json(); places = p.places; gates = p.gates; }
const bil = (a, ch, x, z) => { const u = Math.min(CW - 1.001, Math.max(0, x / CELL - .5)), v = Math.min(CH - 1.001, Math.max(0, z / CELL - .5)), i = u | 0, j = v | 0, f = u - i, g = v - j, o = (j * CW + i) * 4 + ch, d = CW * 4; return (a[o] * (1 - f) + a[o + 4] * f) * (1 - g) + (a[o + d] * (1 - f) + a[o + d + 4] * f) * g; };
let SEED = 0; export const setSeed = (s) => { SEED = seedOf(s); };
/** Metres to the shore at a lake level from 0, the driest, to 1, the fullest. Above 0 is water. */
export function shore(x, z, level) {
  const o = outside(x, z), k = level * 2, lo = k < 1 ? 2 : 1, f = k < 1 ? k : k - 1; let s = -99; if (o < 90) { const a = (bil(water, lo, x, z) - 128) / 2, b = (bil(water, lo - 1, x, z) - 128) / 2; s = a + (b - a) * f; } if (!o) return s;
  const w = farWater(x, z, SEED), a = w[k < 1 ? 0 : 1], b = w[k < 1 ? 1 : 2], q = a + (b - a) * f; return o < 90 ? s + (q - s) * step(0, 90, o) : q;
}
/** Height of the ground above full lake level, before the season lifts it. */
export function height(x, z) { const o = outside(x, z); let h = 0; if (o < 90) h = bil(ground, 0, x, z) / 6; if (!o) return h; const q = farHeight(x, z, SEED, -farWater(x, z, SEED)[2]); return o < 90 ? h + (q - h) * step(0, 90, o) : q; }
/** 1 forest, 2 scrub, 3 open hill and jum, 4 field, 5 town, 6 marsh. */
export function type(x, z) { if (outside(x, z)) return farType(x, z, SEED); return Math.round(ground[((Math.min(CH - 1, (z / CELL) | 0)) * CW + Math.min(CW - 1, (x / CELL) | 0)) * 4 + 1] / 32); }
/** Metres to the middle of the nearest road, up to 63. The surface is 4 m either side. */
export const road = (x, z) => (outside(x, z) ? 63 : bil(ground, 2, x, z) / 4);
/** The water surface is always at height 0. When the lake is low the land stands higher instead, so boats never need a new height. */
export const lift = (level) => 2.6 * (1 - level);
export const land = (x, z, level) => { const s = shore(x, z, level); if (s > 0) return -Math.min(6, s * .17); const e = -s; return Math.min(.2, e * .12) + Math.min(1, e / 9) * lift(level) * .8 + height(x, z) * step(0, 12, e) + step(0, 12, e) * lift(level) * .2; };
/** Can the player be here: by boat, by CNG or on foot. Thick forest away from the shore and the road is the only closed ground. */
export const open = (x, z, level) => shore(x, z, level) > 0 || road(x, z) < 7 || type(x, z) > 1 || shore(x, z, level) > -26 || road(x, z) < 26;
