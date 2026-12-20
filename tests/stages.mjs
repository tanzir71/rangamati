import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { data } from './world.mjs'
import { newRun, act, offersFor } from '../src/jobs/run.ts'
import { makeSaves } from '../src/jobs/save.ts'
import { makeAtlas } from '../src/jobs/atlas.ts'
import { position } from '../src/sim/motion.ts'
import { level } from '../src/jobs/calendar.ts'
const url = process.env.URL ?? 'http://localhost:4248/'
mkdirSync('.test-output', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
const errors = []
const page = await browser.newPage({ viewport: { width: 1100, height: 670 } })
page.setDefaultTimeout(15000)
page.on('requestfailed', (r) => console.log('request failed', r.url(), r.failure()))
page.on('pageerror', (e) => {
  errors.push(e.message)
  console.log('Page error', e.message)
})
page.on('console', (m) => {
  if (m.type() === 'error') {
    errors.push(m.text())
    console.log('Console error', m.text().slice(0, 160))
  }
})
const snap = async (name) => {
  await page.screenshot({ path: '.test-output/' + name + '.png' })
  assert.ok(
    await page.locator('.mark').evaluate((e) => {
      const r = e.getBoundingClientRect()
      return document.elementFromPoint(r.x + 5, r.y + 5) === e
    }),
  )
}
const click = (name) => page.getByRole('button', { name }).first().click()
const key = (k) => page.keyboard.press(k)
let seed = 'biju-4821',
  a = makeAtlas(data, seed)
const state = (id, h, day = 22, ride = 'boat') => {
  const r = newRun({ seed, siteId: id, day })
  r.pose = position(a.site(id), ride, level(day))
  r.hour = h
  r.dusk = day
  if (typeof id === 'string') r.found = [id]
  return r
}
async function scenario(r) {
  const storage = new Map(),
    s = makeSaves({
      getItem: (k) => storage.get(k),
      setItem: (k, v) => storage.set(k, v),
      removeItem: (k) => storage.delete(k),
    })
  s.saveRun(r)
  await page.goto(new URL('index.html', url).href)
  await page
    .getByRole('button', { name: /Resume|New run/ })
    .first()
    .waitFor()
  await page.evaluate(
    (entries) => {
      localStorage.clear()
      for (const [k, v] of entries) localStorage.setItem(k, v)
    },
    [...storage],
  )
  await page.reload()
  await click(/Resume/)
  await page.locator('#helm').waitFor({ state: 'attached' })
  await page.waitForTimeout(2000)
}
try {
  const camp = state(11, 19)
  await scenario(camp)
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 30000 })
  await page.context().setOffline(true)
  try {
    await page.reload()
    await click(/Resume/)
    await page.locator('#sign').getByText('Bargee Lake Valley').waitFor()
    await page.waitForTimeout(2200)
    console.log('offline reload and resume passed')
  } finally {
    await page.context().setOffline(false)
  }
  await snap('bargee')
  await key('t')
  await snap('pitch')
  await click('Pitch here')
  await click('Eat')
  await key('e')
  await snap('camp')
  await key('z')
  await page.getByText('The joma book').waitFor()
  await snap('joma')
  console.log('camp and dawn passed')
  await scenario(state(38, 20))
  await key('f')
  await page.getByText('Space · Lift').waitFor()
  await snap('lamp')
  await key('Space')
  console.log('night net passed')
  const fare = state(9, 6, 22, 'cng')
  const j = offersFor(a, fare).find((j) => j.type === 'fare')
  assert.ok(j)
  act.take(fare, j)
  act.stageDone(fare)
  fare.pose = position(a.site(j.stages.at(-1).site), 'cng', fare.level)
  await scenario(fare)
  await page.getByText(/tip$/).waitFor()
  await snap('paid')
  console.log('fare paid')
  const trip = state(13, 12)
  trip.pose.engine = false
  await scenario(trip)
  await snap('cafe')
  await page.keyboard.down('c')
  await page.getByText('Picture taken').waitFor()
  await page.keyboard.up('c')
  await snap('picture')
  await key('Escape')
  await key('Escape')
  await click('Postcards')
  await snap('album')
  console.log('picture and album passed')
  await scenario(state(34, 12, 18))
  await snap('falls')
  await scenario(state(5, 17.9, 18))
  await snap('bridge')
  await scenario(state(29, 12))
  await key('e')
  await click('Continue up Chengi')
  await page.waitForTimeout(900)
  await snap('chengi')
  await key('e')
  await click('Return to Mahalchhari')
  await page.getByText('Mahalchhari', { exact: true }).first().waitFor()
  console.log('river transfer passed')
  // Use the real generator. Enter at a stage boundary so the tests do not depend on driving speed.
  const overnight = state(9, 14, 22, 'cng')
  overnight.jobIndex = 5
  function findJob(r, match) {
    for (let i = 0; i < 100; i++) {
      const j = offersFor(a, r).find(match)
      if (j) return j
      act.reroll(r)
    }
    throw Error('No matching job')
  }
  const tour = findJob(
    overnight,
    (j) =>
      j.type === 'overnight' &&
      j.stages.some((s) => s.kind === 'swap') &&
      j.stages.some((s) => s.kind === 'view') &&
      !j.stages.some((s) => s.kind === 'fish'),
  )
  act.take(overnight, tour)
  act.stageDone(overnight)
  await scenario(overnight)
  await click('E · Change to boat')
  await page
    .locator('#sign')
    .getByText(/Engine boat/)
    .waitFor()
  await snap('guests')
  while (overnight.job.stages[overnight.stage].kind !== 'camp') act.stageDone(overnight)
  const stay = a.site(overnight.job.stages[overnight.stage].site)
  overnight.pose = position(stay, 'boat', overnight.level)
  overnight.hour = 19
  overnight.wood = 4
  overnight.food = 4
  overnight.siteId = stay.id
  overnight.parked.water = stay.id
  if (stay.far) overnight.found = [stay.id]
  await scenario(overnight)
  await key('t')
  await click('Pitch here')
  for (let i = 0; i < 3; i++) await key('e')
  await click('Eat')
  await click('Eat')
  await key('z')
  await page.getByText('The joma book').waitFor()
  await click('Day 2')
  await page
    .locator('#strip')
    .getByText(/Photos at/)
    .waitFor()
  await snap('sunrise')
  console.log('overnight change, camp, sunrise stage passed')
  const tow = state(0, 10)
  tow.jobIndex = 8
  act.take(
    tow,
    findJob(tow, (j) => j.type === 'tow'),
  )
  const target = a.site(tow.job.stages[0].site)
  tow.pose = position(target, 'boat', tow.level)
  if (target.far) tow.found = [target.id]
  await scenario(tow)
  await page
    .locator('#strip')
    .getByText(/Take to/)
    .waitFor()
  await snap('tow')
  console.log('tow line attached')
  const dry = state(0, 12)
  dry.fuel.diesel = 0
  await scenario(dry)
  await click('Fuel')
  await snap('pump')
  await click('Fill tank')
  await page.getByText(/Tank 0.50/).waitFor()
  console.log('fuel passed')
  const end = state(9, 29.999, 22, 'cng')
  end.marks = 2
  end.money = 0
  await scenario(end)
  await click('Share')
  await snap('share')
  const saving = page.waitForEvent('download')
  await click('Save PNG')
  await (await saving).saveAs('.test-output/card.png')
  console.log('score card downloaded')
  const blocked = await browser.newPage()
  await blocked.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('denied')
      },
    }),
  )
  await blocked.goto(url)
  await blocked.getByText(/Storage unavailable/).waitFor()
  await blocked.getByRole('button', { name: 'New run' }).click()
  await blocked.getByRole('button', { name: 'Start driving' }).click()
  await blocked.getByText('Asambosti', { exact: true }).waitFor()
  console.log('blocked storage passed')
  assert.deepEqual(errors, [])
} catch (e) {
  await snap('stage-error')
  throw e
} finally {
  await browser.close()
}
