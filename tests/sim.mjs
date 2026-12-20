import test from 'node:test'
import assert from 'node:assert/strict'
import { data } from './world.mjs'
import * as W from '../src/world/index.ts'
import { makeAtlas } from '../src/jobs/atlas.ts'
import { route } from '../src/world/route.ts'
import { position, move, dt } from '../src/sim/motion.ts'
import { newRun, act, offersFor } from '../src/jobs/run.ts'
import { makeSaves } from '../src/jobs/save.ts'
import { ride } from '../src/jobs/comfort.ts'
import { night, fireHours } from '../src/jobs/camp.ts'
import { newCast, lift, step, tight } from '../src/jobs/fishing.ts'
import { herdStep } from '../src/sim/environment.ts'
import { DRIVE } from '../src/tuning.ts'
const atlas = makeAtlas(data, 'biju-4821'),
  input = { gas: 1, steer: 0, brake: false, boost: false }
test('Atlas distances in real kilometres and route continuity', () => {
  const distances = [atlas.byWater(0, 34, 0.92), atlas.byRoad(0, 13), atlas.byRoad(0, 18)].map((m) =>
    Math.round(m * DRIVE.kmPerM),
  )
  assert.deepEqual(distances, [11, 12, 23])
  for (const [mode, a, b] of [
    ['cng', 9, 13],
    ['cng', 0, 18],
    ['boat', 13, 34],
  ]) {
    const path = route(
      position(W.places[a], mode, 0.9),
      mode === 'cng' ? W.places[b].stand : W.places[b].moor,
      0.9,
    )
    console.log(mode, a, b, path.length)
    assert.ok(path.length > 20)
  }
})
test('Every real mooring stays in the lowest navigable lake', () => {
  for (const p of W.places.filter((p) => p.moor)) {
    assert.ok(W.shore(...p.moor, 0) > 1, p.en)
    assert.notEqual(atlas.byWater(0, p.id, 0), null, p.en)
  }
})
test('CNG, engine boat, tour boat and speedboat move, turn, brake and reverse', () => {
  for (const k of ['cng', 'boat', 'tour', 'speed']) {
    const b = position(W.places[k === 'cng' ? 9 : 0], k, 0.9)
    for (let i = 0; i < 60; i++) move(b, input, 0.9)
    assert.ok(b.dist > 1, k)
    const a = b.a
    for (let i = 0; i < 20; i++) move(b, { ...input, steer: 1 }, 0.9)
    assert.notEqual(b.a, a)
    for (let i = 0; i < 200; i++) move(b, { ...input, brake: true }, 0.9)
    assert.equal(b.v, 0)
    for (let i = 0; i < 15; i++) move(b, { ...input, gas: -1 }, 0.9)
    assert.ok(b.v < 0)
  }
})
test('Fuel limits, empty-tank recovery and gentle braking', () => {
  const r = newRun({ seed: 'fuel', siteId: 9 })
  assert.equal(act.burn(r, 'road', 1000), 0)
  assert.equal(r.fuel.octane, 2.55)
  assert.ok(act.burn(r, 'water', 10000) > 0)
  assert.equal(r.fuel.diesel, 0)
  assert.equal(act.buyFuel(r, 'water', 1, 135), 1)
  assert.equal(r.money, 365)
  assert.ok(ride(0.7, 1, { brake: 0.15 }) > ride(0.7, 1, { brake: 0.5 }))
})
test('A warm camp and a patient, quiet net', () => {
  assert.equal(fireHours(4), 12)
  assert.equal(night({ quality: 1, bundles: 4, food: 2, guests: 3 }).rest, 1)
  const cast = (duration, noisy) => {
    const c = newCast({ seed: 'net', night: 22, place: 0 })
    while (c.t < duration * c.peakS || (duration === 1 && tight(c) < 0.95)) step(c, dt, noisy ? 2 : 0)
    return lift(c).kg
  }
  assert.ok(cast(1) > 5 * cast(0.12))
  assert.equal(cast(1, true), 0)
})
test('Herd waits and the forest setting shortens the hold', () => {
  const h = { wait: 72, progress: 0 },
    forest = { ...h, heard: true }
  for (let i = 0; i < 180; i++) {
    herdStep(h, true)
    herdStep(forest, true)
  }
  assert.ok(h.wait > 60)
  assert.ok(forest.wait <= 0)
})
test('Deterministic run and mid-stage save restore', () => {
  const run = newRun({ seed: 'biju-4821', siteId: 9 })
  assert.deepEqual(offersFor(atlas, run), offersFor(makeAtlas(data, run.seed), structuredClone(run)))
  act.take(run, offersFor(atlas, run)[0])
  act.stageDone(run)
  run.pose = position(W.places[9], 'cng', 0.9)
  const store = makeSaves()
  assert.equal(store.persistent, false)
  assert.ok(store.saveRun(run))
  assert.deepEqual(store.loadRun(), JSON.parse(JSON.stringify(run)))
})

import { Conditions } from '../src/sim/environment.ts'
import { RIDE, WEATHER } from '../src/tuning.ts'
import { until } from '../src/jobs/calendar.ts'
import { joma } from '../src/jobs/run.ts'
import { stock } from '../src/jobs/stock.ts'
test('Warnings allow three seconds and the herd can only be approached to the safety line', () => {
  const b = position(W.places[9], 'cng', 0.9),
    conditions = new Conditions()
  const g = {
    b,
    run: newRun({ seed: 'quiet', siteId: 9 }),
    atlas,
    by: 'road',
    level: 0.9,
    settings: {},
    path: [],
  }
  for (const [name, r] of Object.entries(RIDE)) {
    const margin = name === 'cng' ? WEATHER.herdStopM : 14
    assert.ok((WEATHER.warningM - margin) / r.cruise >= WEATHER.reactS)
  }
  for (const side of [-1, 1]) {
    const d = side * (WEATHER.herdStopM - 0.1)
    conditions.hazard = {
      kind: 'elephants',
      x: b.x + Math.sin(b.a) * d,
      z: b.z + Math.cos(b.a) * d,
      age: 5,
      wait: 60,
    }
    b.v = side * 5
    conditions.update(g, false, side)
    assert.ok(conditions.blocked)
    assert.equal(b.v, 0)
    conditions.update(g, false, -side)
    assert.equal(conditions.blocked, false)
  }
})
test('First three hires with gentle trips and one night at camp', () => {
  const r = newRun({ seed: 'biju-4821', siteId: 9 })
  for (let d = 1; d <= 3; d++) {
    while (r.money < joma(r) + 200 && r.hour < 18) {
      const offers = offersFor(atlas, r).filter((j) => !j.night && j.type !== 'tow')
      const job = offers.find((j) => Object.entries(j.litres).every(([k, l]) => r.fuel[k] > l + 0.05))
      if (!job) {
        const site = atlas.site(r.siteId),
          q = stock(r.seed, r.day, site)
        for (const by of ['road', 'water']) {
          const k = RIDE[r.owns[by]].fuel
          if (r.parked[by] === r.siteId && q[k]?.litres) act.buyFuel(r, by, q[k].litres, q[k].price)
        }
        act.reroll(r)
        act.pass(r, 10)
        continue
      }
      act.take(r, job)
      for (const [by, m] of Object.entries(job.metres)) assert.equal(act.burn(r, by, m), 0)
      r.comfort = ride(r.comfort, job.expectedS, { brake: 0.1, turn: 0.12 })
      assert.equal(act.pass(r, job.expectedS * 1.15), 0)
      while (act.stageDone(r) === 'next') {}
      act.complete(r, job.stages.at(-1).site)
    }
    if (d === 1) {
      r.rest = night({ quality: 1, bundles: r.wood, food: 1, guests: 0 }).rest
      r.food--
      r.wood = 0
      r.stats.nights++
    }
    assert.equal(act.pass(r, until(r.hour, 6) + 0.01), 1)
    act.dawn(r)
    console.log('Day', d, 'jobs', r.stats.jobs, 'cash', r.money, 'paid', r.last)
    assert.equal(r.marks, 0)
  }
  assert.equal(r.paidDays, 3)
  assert.equal(r.stats.nights, 1)
})
