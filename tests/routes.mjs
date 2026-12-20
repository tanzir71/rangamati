import { data } from './world.mjs'
import * as W from '../src/world/index.ts'
import { GATES, channelPoint } from '../src/world/far.ts'
import { route } from '../src/world/route.ts'
import { position } from '../src/sim/motion.ts'
import { project, nearestRoad } from '../src/world/roads.ts'
import { VIEW } from '../src/tuning.ts'
import assert from 'node:assert/strict'
const lv = 0.9,
  lane = nearestRoad(),
  angles = []
for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) angles.push([i, j])
// Project each pixel centre down the (1,1,1) camera ray, taking the first surface.
function frame(x, z, car, a, v) {
  let sx = 0,
    sz = 0,
    hit = 0
  for (const [i, j] of angles)
    if (W.open(x + i * 8, z + j * 8, lv)) {
      sx += i
      sz += j
    }
  const y = car ? project(x, z, lane).y : 0
  const cx = x + sx * 0.13 + Math.sin(a) * v * 0.38,
    cz = z + sz * 0.13 + Math.cos(a) * v * 0.38
  const size = car ? VIEW.roadM : VIEW.boatM
  for (let j = 0; j < 12; j++)
    for (let i = 0; i < 18; i++) {
      const u = (((i + 0.5) / 18 - 0.5) * size * 16) / 9 / Math.sqrt(2)
      const w = ((j + 0.5) / 12 - 0.5) * size * Math.sqrt(1.5)
      const X = cx + u + w - y,
        Z = cz - u + w - y
      let h = 38
      while (h > 0 && h > W.land(X + h, Z + h, lv)) h = Math.max(0, h - 1.5)
      hit += +W.open(X + h, Z + h, lv)
    }
  return hit / 216
}
let minimum = 1
for (const [mode, start, end] of [
  ['cng', 9, 13],
  ['cng', 0, 18],
  ['cng', 0, 13],
  ['cng', 18, 19],
  ['boat', 0, 34],
  ['boat', 13, 34],
  ['boat', 0, 38],
  ['boat', 38, 41],
  ['boat', 0, 11],
  ['boat', 0, 36],
]) {
  const car = mode === 'cng',
    b = position(data.places[start], mode, lv)
  const path = route(b, car ? data.places[end].stand : data.places[end].moor, lv)
  assert.ok(path.length > 2, 'No path ' + start + ' to ' + end)
  let i = 0,
    t = 0,
    s = 0,
    v = car ? 11 : 8
  for (let second = 0; second < 300; second++) {
    const a = path[i],
      c = path[i + 1],
      dx = c[0] - a[0],
      dz = c[1] - a[1],
      len = Math.hypot(dx, dz) || 0.01
    s += frame(a[0] + (dx * t) / len, a[1] + (dz * t) / len, car, Math.atan2(dx, dz), v)
    t += v
    while (i + 1 < path.length) {
      const d = Math.hypot(path[i][0] - path[i + 1][0], path[i][1] - path[i + 1][1])
      if (t < d) break
      t -= d
      i++
      if (i === path.length - 1) {
        path.reverse()
        i = 0
      }
    }
  }
  minimum = Math.min(s / 300, minimum)
  console.log(mode, data.places[start].en, 'to', data.places[end].en, (s / 3).toFixed(2) + '%')
}
for (const gate of GATES) {
  let prev
  for (let i = 0; i <= 3600 * 60; i++) {
    const [x, z] = channelPoint(gate, (gate.key === 'chengi' ? 110 : 0) + (i * 9) / 60, W.seedOf('biju-4821'))
    if (prev) assert.ok(Math.hypot(x - prev[0], z - prev[1]) < 2)
    assert.ok(W.shore(x, z, 0) > 1, gate.key + ' at ' + i)
    if (i % 60 === 0) assert.ok(Number.isFinite(W.land(x + 80, z + 80, lv)))
    prev = [x, z]
  }
  console.log(gate.en, 'one simulated hour clear')
}
assert.ok(minimum >= 0.7)
