// Who has fuel today. Pure: the seed, the day and the place decide. The player only knows what they have seen or been told.
import { makeRng } from './rng.js';
import { FUEL } from './tuning.js';
/** { diesel, octane }: { litres, price } or null for each. Pumps and big ghats rarely run dry. Jars in a bazar often do. */
export function stock(seed, day, p) {
  const r = makeRng(`${seed}:stock:${day}:${p.id}`), big = (k) => ({ litres: r.chance(.06) ? 0 : 200, price: FUEL[k] }), jar = (k, odds) => (r.chance(odds) ? { litres: r.int(2, 9), price: Math.round(FUEL[k] * FUEL.jar * r.range(.94, 1.12)), jar: true } : { litres: 0, price: 0, jar: true });
  return { diesel: p.sell.includes('d') ? big('diesel') : p.sell.includes('j') && p.moor ? jar('diesel', .72) : null, octane: p.sell.includes('o') ? big('octane') : p.sell.includes('j') && p.stand ? jar('octane', .8) : null };
}
/** One true thing a passenger says on the way: where fuel is today, or where it has run out. */
export function rumour(atlas, run, rng) { const here = run.siteId, l = [...atlas.reach(here, 'water', run.level, 6000), ...atlas.reach(here, 'road', run.level, 5000)].map((q) => q.to).filter((p) => p.sell.includes('j') || p.sell.includes('d') || p.sell.includes('o')), p = l.length ? rng.pick(l) : null; if (!p) return null; const s = stock(run.seed, run.day, p), kind = s.diesel && (!s.octane || rng.chance(.6)) ? 'diesel' : 'octane', q = s[kind]; return q && { place: p.id, kind, has: q.litres > 0, price: q.price }; }
