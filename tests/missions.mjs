// npx tsx tests/missions.mjs [places.json]   Two bots play thousands of days. Run it while changing numbers; Codex runs it only in the last milestone.
import fs from 'fs'
import { fileURLToPath } from 'url'
import { heatAt, TWISTS, TYPES } from '../src/jobs/generator.ts'
import { newRun, offersFor, act, summary, joma, has } from '../src/jobs/run.ts'
import { makeSaves } from '../src/jobs/save.ts'
import { makeRng } from '../src/jobs/rng.ts'
import { makeAtlas } from '../src/jobs/atlas.ts'
import { season, level, moon, until } from '../src/jobs/calendar.ts'
import { stock, rumour } from '../src/jobs/stock.ts'
import { newCast, step, lift, value, tight, sorted } from '../src/jobs/fishing.ts'
import { judge, night } from '../src/jobs/camp.ts'
import { ride } from '../src/jobs/comfort.ts'
import { meet, MEET } from '../src/jobs/encounters.ts'
import { cardFor, CARDS } from '../src/jobs/cards.ts'
import { offerText } from '../src/ui/text.en.ts'
import { farWater, seedOf, GATES } from '../src/world/far.ts'
import { LIMITS, SAVE, RIDE, FUEL } from '../src/tuning.ts'
let bad = 0
const ok = (c, m, x) => {
  if (!c && bad++ < 18) console.log('FAIL', m, x ?? '')
}
const data = JSON.parse(
    fs.readFileSync(
      process.argv[2] || fileURLToPath(new URL('../public/world/places.json', import.meta.url)),
    ),
  ),
  real = data.places,
  both = real.filter((p) => p.moor && p.stand)
const VIEWS = (j) => j.stages.filter((s) => s.kind === 'view')
const check = (offers, run, atlas) => {
  ok(offers.length === 3, 'three offers')
  const H = has(run),
    S = season(run.day)
  for (const j of offers) {
    const id = j.type + ' ' + j.id
    ok(
      j.stages.length > 1 && j.stages.every((s) => Number.isFinite(s.x) && Number.isFinite(s.z)),
      'stages',
      id,
    )
    ok(j.expectedS <= LIMITS.maxBigS && j.expectedS > 10, 'length', [id, j.expectedS])
    ok(!j.timeLimitS || j.timeLimitS >= j.expectedS * LIMITS.slackMin - 1, 'time', id)
    ok(j.pay > 0, 'pay', id)
    ok(
      j.twists.every((t) => !TWISTS[t].seasons || TWISTS[t].seasons.includes(S.key)),
      'twist season',
      [id, j.twists],
    )
    ok(!(S.ban && j.stages.some((s) => s.kind === 'fish')), 'no fishing in the closed months', id)
    ok(
      !(S.bridgeUnder && VIEWS(j).some((s) => s.p.at === 'Hanging Bridge')),
      'no visits to a bridge under water',
      id,
    )
    ok(
      !(S.falls < 0.1 && j.type === 'tour' && VIEWS(j).some((s) => s.p.spot === 'fall')),
      'no dry waterfalls on a tour',
      id,
    )
    ok(H[j.by], 'the vehicle is here', id)
    ok(j.people <= (j.by === 'road' ? 3 : 6), 'seats', [id, j.people])
    ok(j.stages.at(-1).kind === 'deliver', 'ends with deliver', id)
    const e = atlas.site(j.stages.at(-1).site)
    ok(j.by === 'road' ? e.stand : e.moor, 'ends where the vehicle can be', id)
    const t = offerText(j)
    ok(!/undefined|NaN|null|\[object/.test(t.title + t.line), 'text', t)
    ok(t.title.length <= 34, 'title too long for the card', t.title)
  }
}
// 1. every place, every half month, morning to night, first job to four hundredth
let n = 0,
  grid = 0
const A0 = makeAtlas(data, 'grid')
for (const p of real)
  for (let day = 0; day < 24; day++)
    for (const [jobIndex, hour] of [
      [0, 7],
      [4, 11],
      [12, 15],
      [60, 19],
      [400, 9],
    ]) {
      const run = { ...newRun({ seed: 'grid', siteId: p.id, day }), jobIndex, hour }
      if (!p.moor) run.parked.water = -1
      if (!p.stand) run.parked.road = -1
      if (p.moor && A0.byWater(p.id, A0.byKey.reserve_bazar.id, run.level) == null) {
        if (!p.stand) {
          ok(0, 'cut off', p.key)
          continue
        }
        run.parked.water = -1
      }
      check(offersFor(A0, run), run, A0)
      n += 3
      grid++
    }
// 2. the far rivers: always water to lie in, always offers, whatever the season
let far = 0
for (const seed of ['biju-1', 'kechki-77', 'jum-4821', 'ghat-9']) {
  const A = makeAtlas(data, seed),
    S = seedOf(seed)
  for (const g of GATES)
    for (const i of [0, 1, 2, 5, 9, 20, 60]) {
      const s = A.site(`${g.key}:${i}`)
      for (const day of [10, 18, 3]) {
        const run = { ...newRun({ seed, siteId: s.id, day }), jobIndex: 7, hour: 9 }
        run.parked.road = -1
        ok(farWater(...s.moor, S)[0] > 3, 'far mooring has water in the dry months', s.id)
        check(offersFor(A, run), run, A)
        far += 3
      }
    }
}
// 3. two bots live the whole life: driving time, fuel, nights, joma
const secs = {},
  types = {},
  areas = {},
  twist = {}
let jobs = 0,
  dry = 0
const t0 = performance.now()
function live(kind, r, maxDays) {
  const seed = `${kind}-${r}`,
    A = makeAtlas(data, seed),
    rng = makeRng('bot' + seed),
    home = rng.pick(
      both.filter((p) =>
        ['reserve_bazar', 'tabalchhari', 'berannye', 'kaptai_jetty', 'asambosti'].includes(p.key),
      ),
    ).id,
    run = newRun({ seed, siteId: home }),
    skill = kind === 'careful' ? 0.9 : 0.62
  let guard = 0
  const fill = (by) => {
      const q = stock(seed, run.day, A.site(run.siteId))[RIDE[run.owns[by]].fuel]
      if (q && q.litres) act.buyFuel(run, by, q.litres, q.price)
    },
    spend = (s) => {
      for (let k = act.pass(run, s); k > 0; k--) if (!act.dawn(run)) return false
      return true
    }
  while (!run.over && run.day - run.startDay < maxDays && guard++ < 6000) {
    const offers = offersFor(A, run)
    check(offers, run, A)
    const H = has(run)
    for (const by of ['road', 'water']) if (H[by]) fill(by)
    if (run.hour >= 18.5 || run.hour < 5) {
      // night: net if it is open, else sleep
      const h = offers.find((j) => j.type === 'haul')
      if (h && kind === 'careful' && rng.chance(0.6)) {
        act.take(run, h)
      } else {
        if (!season(run.day).ban && kind === 'careful' && H.water && run.hour > 18 && rng.chance(0.35)) {
          const c = newCast({ seed, place: run.siteId, night: run.day, moon: moon(run.day) })
          while (c.t < c.peakS * 0.95 || tight(c) < skill) {
            step(c, 0.1)
            if (c.t > 90) break
          }
          lift(c)
          run.money += value(c.lifted.kg, 6.5, false, c.lifted.rui)
          run.stats.kg += c.lifted.kg + c.lifted.rui
        }
        const toDawn = until(run.hour, 6) + 1
        if (!spend(toDawn)) break
        continue
      }
    } else {
      const score = (j) => {
        const R = Object.entries(j.litres).reduce((s, [f, l]) => s + l * FUEL[f], 0),
          short = Object.entries(j.litres).some(([f, l]) => l > run.fuel[f] * 0.95)
        return ((j.pay - R) / (j.expectedS + 20)) * (short ? 0.15 : 1)
      }
      act.take(
        run,
        kind === 'careful' ? [...offers].sort((a, b) => score(b) - score(a))[0] : rng.pick(offers),
      )
    }
    const j = run.job
    types[j.type] = (types[j.type] || 0) + 1
    if (j.area) areas[j.area] = (areas[j.area] || 0) + 1
    for (const t of j.twists) twist[t] = (twist[t] || 0) + 1
    let alive = true,
      guided = false
    for (const [by, m] of Object.entries(j.metres)) {
      const R = RIDE[run.owns[by]],
        need = (m / 1000) * R.use - run.fuel[R.fuel]
      if (need > 0 && !j.twists.includes('nofuel') && rng.chance(skill * 0.9)) {
        const q = Math.min(need + 0.5, run.money / (FUEL[R.fuel] * 1.3))
        run.fuel[R.fuel] += q
        run.money -= Math.round(q * FUEL[R.fuel] * 1.3)
      }
      /* jars on the way */ const left = act.burn(run, by, m)
      if (left) {
        dry++
        alive = spend(left / 2.2) && alive
      }
    }
    for (let s = 0; s < 80; s++)
      run.comfort = ride(
        run.comfort,
        1,
        rng.chance(1 - skill) ? { brake: rng.range(0.2, 0.5), turn: rng.range(0.2, 0.5) } : {},
      )
    if (j.stages.some((s) => s.kind === 'camp')) {
      alive = spend(until(run.hour, 5.6)) && alive
    }
    alive = spend(j.expectedS * rng.range(0.9, kind === 'careful' ? 1.15 : 1.5)) && alive
    if (!alive) break
    let fisher = false
    while (act.stageDone(run) === 'next') {
      fisher ||= run.aboard.fisher
      guided ||= run.aboard.guide
    }
    ok(fisher === (j.type === 'haul'), 'a fisher only on a night net', j.type)
    ok(guided === !!j.stages.some((s) => s.p.who === 'guide'), 'guide')
    const end = j.stages.at(-1).site
    act.complete(run, end)
    ok(run.aboard.people === 0 && !run.aboard.fisher, 'everyone gets off')
    for (const by of ['road', 'water']) {
      const p = A.site(run.siteId)
      if (!has(run)[by] && (by === 'road' ? p.stand : p.moor) && typeof run.parked[by] === 'number') {
        const m =
          by === 'road'
            ? A.byRoad(run.parked[by], run.siteId)
            : A.byWater(run.parked[by], run.siteId, run.level)
        if (m != null && rng.chance(0.5)) act.send(run, by, m)
      }
    }
    jobs++
    ;(secs[j.type] ||= []).push(j.expectedS)
  }
  return run
}
const out = {}
for (const [kind, k, max] of [
  ['careful', 60, 120],
  ['casual', 60, 120],
]) {
  const D = [],
    E = [],
    J = []
  let lost = 0
  for (let r = 0; r < k; r++) {
    const run = live(kind, r, max)
    D.push(run.day - run.startDay)
    E.push(run.earned)
    J.push(run.stats.jobs / Math.max(1, run.day - run.startDay))
    if (run.over) lost++
  }
  const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1]
  out[kind] = {
    medianDays: med(D),
    shortest: Math.min(...D),
    longest: Math.max(...D),
    medianEarned: med(E),
    jobsADay: +med(J).toFixed(1),
    ended: lost + '/' + k,
  }
}
{
  const run = live('careful', 999, 0)
  void run
}
{
  const A = makeAtlas(data, 'long')
  let run = newRun({ seed: 'long', siteId: A.byKey.reserve_bazar.id })
  const rng = makeRng('long')
  for (let i = 0; i < 3000; i++) {
    run.money = 9e5
    const o = offersFor(A, run),
      j = rng.pick(o)
    check(o, run, A)
    act.take(run, j)
    while (act.stageDone(run) === 'next');
    act.complete(run, j.stages.at(-1).site)
    if (act.pass(run, j.expectedS + 40)) act.dawn(run)
    types[j.type] = (types[j.type] || 0) + 1
    jobs++
  }
  out.longRun = `${run.stats.jobs} jobs, ${run.day - run.startDay} days, never stuck`
}
ok(
  Object.keys(TYPES).every((t) => types[t]),
  'every job type is used',
  types,
)
ok(new Set(Object.keys(areas)).size >= 6, 'camps in every area', areas)
// 4. same seed, same life. Saving and loading changes nothing
const play = (cut) => {
  const A = makeAtlas(data, 'same')
  let run = newRun({ seed: 'same', siteId: A.byKey.berannye.id })
  const rng = makeRng('picks'),
    log = []
  for (let i = 0; i < 80; i++) {
    if (cut && i % 9 === 0) run = JSON.parse(JSON.stringify(run))
    const j = offersFor(A, run)[rng.int(0, 2)]
    log.push(j.id, j.type, j.pay)
    act.take(run, j)
    while (act.stageDone(run) === 'next');
    act.complete(run, j.stages.at(-1).site)
    if (act.pass(run, j.expectedS)) act.dawn(run)
    run.money = 5000
  }
  return log.join() + run.earned
}
ok(play(false) === play(true), 'resume equals no break')
// 5. the small machines
ok(level(18.5) > 0.99 && level(10.5) < 0.06 && level(34.5) < 0.06, 'lake level')
ok([10, 13, 16].every((d) => season(d).ban) && ![9, 17, 22].some((d) => season(d).ban), 'closed months')
{
  const g = { early: 0, good: 0, noisy: 0 }
  for (let i = 0; i < 300; i++) {
    const o = { seed: 's' + i, place: 1, night: i, moon: 0.3 }
    const a = newCast(o)
    for (let t = 0; t < 8; t += 0.1) step(a, 0.1)
    g.early += lift(a).kg
    const b = newCast(o)
    while (b.t < b.peakS || tight(b) < 0.95) step(b, 0.1)
    g.good += lift(b).kg + b.lifted.rui
    g.rui = (g.rui || 0) + (b.lifted.rui ? 1 : 0)
    {
      const l = sorted(b.lifted.kg, b.lifted.rui, makeRng('l' + i)),
        kg = l.reduce((q, x) => q + x.kg, 0)
      ok(kg === Math.round(b.lifted.kg) + b.lifted.rui, 'the landing adds up', l)
    }
    const c = newCast(o)
    while (c.t < c.peakS || tight(c) < 0.95) step(c, 0.1, 0.6)
    g.noisy += lift(c).kg
  }
  ok(g.good > g.early * 3 && g.good > g.noisy * 2.5, 'patience and quiet pay', g)
  out.nets = `patient ${(g.good / 300).toFixed(1)} kg, early ${(g.early / 300).toFixed(1)} kg, engine on ${(g.noisy / 300).toFixed(1)} kg`
}
ok(
  judge({ slope: 0.2, shoreM: 10, trees: 0.6, wind: 0.2, elephants: false }).why === 'good' &&
    judge({ slope: 0.2, shoreM: 10, trees: 0.6, wind: 0.2, elephants: true }).why === 'elephants',
  'camp spots',
)
ok(
  night({ quality: 1, bundles: 4, food: 3, guests: 3 }).woke === null &&
    night({ quality: 1, bundles: 1, food: 3, guests: 3 }).woke === 'cold',
  'camp nights',
)
{
  const A = makeAtlas(data, 'r'),
    r = makeRng('r'),
    run = newRun({ seed: 'r', siteId: A.byKey.berannye.id })
  for (let i = 0; i < 200; i++) {
    const q = rumour(A, run, r)
    ok(q && stock('r', run.day, A.site(q.place))[q.kind].litres > 0 === q.has, 'a rumour is always true', q)
  }
}
{
  const seen = {}
  let on = 0,
    all = 0
  for (let day = 0; day < 24; day++)
    for (let h = 0; h < 24; h += 1.5)
      for (let i = 0; i < 40; i++)
        for (const by of ['road', 'water']) {
          const x = i * 611,
            a = by === 'road' ? 'link road' : 'kattali',
            m = meet('m', day, h, x, 900, by, a)
          all++
          if (!m) continue
          on++
          seen[m.kind] = (seen[m.kind] || 0) + 1
          ok(!(m.kind === 'nets' && season(day).ban), 'no nets in the closed months')
          ok(!(m.kind === 'elephants' && h >= 8 && h < 17), 'elephants only from dusk to early morning', h)
          ok(
            JSON.stringify(m) === JSON.stringify(meet('m', day, h, x, 900, by, a)),
            'the same stretch, the same thing',
          )
        }
  ok(
    Object.keys(MEET).every((k) => seen[k]),
    'everything can be met',
    seen,
  )
  out.met = `${Math.round((on / all) * 100)}% of stretches`
  const A = makeAtlas(data, 'c')
  const got = new Set()
  for (const p of A.real)
    for (let day = 0; day < 24; day++)
      for (const hour of [2, 6, 12, 17.5, 22])
        for (const sky of ['clear', 'fog', 'rain']) {
          const c = cardFor(p, day, { hour, sky, moon: moon(day) })
          if (c) got.add(p.key + c.name)
        }
  out.cards = got.size + ' postcards on the real map'
  for (const [k, l] of Object.entries(CARDS))
    if (A.byKey[k]) for (const [n] of l) ok(got.has(k + n), 'every postcard can be found', k + ' ' + n)
}
{
  const r = newRun({ seed: 'shop', siteId: 0 })
  r.money = 20000
  ok(act.buy(r, 'wood') && act.buy(r, 'wood') && !act.buy(r, 'wood') && r.wood === 4, 'four bundles at most')
  ok(act.buy(r, 'food') && r.food === 4, 'two meals')
  ok(act.buy(r, 'ice') && !act.buy(r, 'ice'), 'one load of ice')
  r.hull = 0.65
  ok(act.mend(r) === 4 && r.hull === 1, 'mended')
  act.card(r, 34, 'a')
  act.card(r, 34, 'a')
  act.card(r, 5, 'b')
  ok(act.sellCards(r) === 240 && act.sellCards(r) === 0, 'a card sells once')
  r.fish = 10
  r.rui = 3
  r.hour = 6
  ok(act.sellFish(r) === 1730 && r.fish === 0 && !r.ice, 'fish at dawn')
  const m = r.money
  ok(
    act.upgrade(r, 'water', 'tour') &&
      r.owns.water === 'tour' &&
      r.money === m - 14000 &&
      !act.upgrade(r, 'water', 'speed'),
    'a better boat',
  )
  r.money = 10
  ok(!act.buy(r, 'food') && r.money === 10, 'no money, no food')
}
// 6. saves: newest wins, a torn write falls back, full or blocked storage still plays
class Fake {
  constructor(max = 1e9) {
    this.m = new Map()
    this.max = max
  }
  getItem(k) {
    return this.m.get(k) ?? null
  }
  setItem(k, v) {
    let s = v.length
    for (const [q, w] of this.m) if (q !== k) s += w.length
    if (s > this.max) throw new Error('quota')
    this.m.set(k, v)
  }
  removeItem(k) {
    this.m.delete(k)
  }
}
{
  const st = new Fake(),
    s = makeSaves(st),
    run = newRun({ seed: 'a', siteId: 0 })
  for (let i = 1; i <= 5; i++) {
    run.earned = i
    s.saveRun(run)
  }
  ok(s.loadRun().earned === 5, 'newest slot')
  const top = [...st.m]
    .filter(([k]) => /run\.[ab]/.test(k))
    .sort((x, y) => JSON.parse(y[1]).n - JSON.parse(x[1]).n)[0][0]
  st.m.set(top, st.m.get(top).slice(0, 80))
  ok(s.loadRun().earned === 4, 'torn write falls back')
  for (let i = 0; i < 70; i++) s.addRun({ id: 'r' + i, score: (i * 37) % 1000, when: i })
  ok(s.runs().length === SAVE.keepRuns, 'keeps the best')
  const s2 = makeSaves(new Fake())
  ok(
    s2.importAll(s.exportAll(), true).added === SAVE.keepRuns && s2.loadRun().earned === 4,
    'export and import',
  )
  ok(!s2.importAll('junk').ok, 'bad import refused')
  const none = makeSaves({
    getItem() {
      throw 1
    },
    setItem() {
      throw 1
    },
    removeItem() {},
  })
  ok(!none.persistent && none.saveRun(run) && none.loadRun(), 'plays on without storage')
  const full = makeSaves(new Fake(6000))
  for (let i = 0; i < 50; i++) full.addRun({ id: 'x' + i, score: i, when: i })
  ok(full.saveRun(run) && full.loadRun(), 'makes room when full')
  ok(summary(run).seed === 'a', 'summary')
}
console.log(
  `${n + far} offers checked at ${grid} places and times, ${jobs} jobs played, ${((performance.now() - t0) / jobs).toFixed(2)} ms a job, ran dry ${dry} times`,
)
console.log('jobs', types)
console.log('camps', areas)
console.log(
  'seconds a job',
  Object.fromEntries(
    Object.entries(secs).map(([k, v]) => [k, Math.round(v.reduce((a, b) => a + b, 0) / v.length)]),
  ),
)
console.log('twists', twist)
console.log(out)
console.log(
  'heat',
  [0, 5, 10, 30, 100].map((i) => heatAt(i).toFixed(2)).join(' '),
  'joma',
  [0, 5, 10, 20, 40].map((i) => joma({ day: i, startDay: 0 })).join(' '),
)
console.log(bad ? bad + ' problems' : 'all good')
process.exit(bad ? 1 : 0)
