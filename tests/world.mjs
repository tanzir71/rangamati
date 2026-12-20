import { readFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import * as W from '../src/world/index.ts'
import { layRoads } from '../src/world/roads.ts'
const load = (name) => readFileSync(new URL('../public/world/' + name, import.meta.url))
const png = (name) => new Uint8ClampedArray(PNG.sync.read(load(name)).data)
export const data = JSON.parse(load('places.json'))
W.useWorld(png('water.png'), png('ground.png'), JSON.parse(load('roads.json')), data)
W.setSeed('biju-4821')
layRoads(0.9)
