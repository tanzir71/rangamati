// Night fishing with a lamp and a lift net. Pure: step it with the frame time, read what to draw, lift when it looks right.
// The lamp gathers them, noise scatters them. The shoal breathes in and out, so the best moment to lift keeps coming back, a little better each time, until it thins.
import { makeRng } from './rng.js';
import { FISH } from './tuning.js';
export function newCast({ seed, place, night, moon = .5, mate = false, rich = 1 }) { const r = makeRng(`${seed}:cast:${night}:${place}`); return { t: 0, calm: 1, crowd: 0, peakS: r.range(26, 44), beat: r.range(4.6, 6.4), phase: r.range(0, 6.28), rui: r.int(...FISH.ruiKg), most: r.range(7, 15) * rich * (1.35 - .7 * moon) * (mate ? 1.5 : 1), mate, lifted: null }; }
/** noise 0 to 1: engine on 1, moving .5, horn 1, another boat passing .4. */
export function step(c, dt, noise = 0) { if (c.lifted) return c; c.t += dt; c.calm = Math.min(1, Math.max(0, c.calm + dt * (noise > .05 ? -.5 * noise : .09))); const want = Math.exp(-(((c.t - c.peakS) / (c.peakS * .62)) ** 2)) * c.calm; c.crowd += (want - c.crowd) * Math.min(1, dt * .8); return c; }
/** 0 to 1: how tight the shoal is under the net right now. Draw it as the ring closing. */
export const tight = (c) => .5 + .5 * Math.sin(c.t / c.beat * 6.283 + c.phase);
/** Lifting on a tight shoal catches nearly all of it. Lifting on a loose one, about a third. */
export function lift(c) { if (c.lifted) return c.lifted; const t = tight(c), share = .28 + .72 * t ** 1.6, kg = +(c.most * c.crowd * share).toFixed(1), big = t > .93 && c.crowd > .6; return (c.lifted = { kg, rui: big ? c.rui : 0, clean: t > .8, golden: big }); }
/** The catch sorted for the landing screen: [{ en, bn, kg, price }]. The kilos always add up to what was caught. */
export function sorted(kg, rui, r) { const a = Math.round(kg * r.range(.5, .7)), l = [{ en: 'Kechki', bn: 'কেচকি', kg: a, price: FISH.priceKg }, { en: 'Chapila', bn: 'চাপিলা', kg: Math.round(kg) - a, price: FISH.priceKg }]; if (rui) l.push({ en: 'One big rui', bn: 'রুই', kg: rui, price: FISH.rui }); return l.filter((q) => q.kg > 0); }
/** What the catch is worth at the landing, by the hour. Ice slows the loss. */
export const value = (kg, hour, ice, rui = 0) => Math.round((kg * FISH.priceKg + rui * FISH.rui) * Math.max(.25, 1 - Math.max(0, hour - 6) * (ice ? FISH.iceLoss : FISH.warmLoss)) / 10) * 10;
