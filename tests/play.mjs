import { chromium, firefox, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
mkdirSync('.test-output', { recursive: true })
const url = process.env.URL ?? 'http://localhost:4248/'
const duration = Number(process.env.DURATION ?? 60) * 1000
const browsers = { chromium, firefox, webkit, chrome: chromium, msedge: chromium }
async function play(platform) {
  const [kind, device] = platform.split('-'),
    phone = device === 'phone'
  const options =
    kind === 'chrome' || kind === 'msedge'
      ? { channel: kind }
      : kind === 'chromium'
        ? { args: ['--enable-unsafe-swiftshader'] }
        : {}
  const browser = await browsers[kind].launch(options)
  try {
    const page = await browser.newPage({
      viewport: phone ? { width: 844, height: 390 } : { width: 1440, height: 810 },
      hasTouch: phone,
      isMobile: phone && kind !== 'firefox',
    })
    page.setDefaultTimeout(18000)
    const errors = []
    page.on('pageerror', (e) => {
      errors.push(e.message)
      console.log(platform, e.message)
    })
    page.on('console', (m) => {
      if (m.type() === 'error') {
        errors.push(m.text())
        console.log(platform, m.text().slice(0, 240))
      }
    })
    const snap = async (name) => page.screenshot({ path: '.test-output/' + platform + '-' + name + '.png' })
    const menu = async (name) => page.getByRole('button', { name }).click()
    const checkMark = async () =>
      assert.equal(
        await page.locator('.mark').evaluate((e) => {
          const r = e.getBoundingClientRect()
          return document.elementFromPoint(r.x + 4, r.y + 6) === e
        }),
        true,
      )
    await page.addInitScript(() => {
      const state = (window.reading = { draws: 0, tris: 0, frames: 0, peakDraws: 0, peakTris: 0, ms: 0 })
      const gl = WebGL2RenderingContext.prototype
      for (const [method, index, instances] of [
        ['drawArrays', 2],
        ['drawElements', 1],
        ['drawElementsInstanced', 1, 4],
        ['drawArraysInstanced', 2, 3],
      ]) {
        const call = gl[method]
        gl[method] = function (...args) {
          state.draws++
          if (args[0] === 4) state.tris += (args[index] * (instances ? args[instances] : 1)) / 3
          return call.apply(this, args)
        }
      }
      let start = 0
      function frame(t) {
        if (state.draws) {
          if (!start) start = t
          state.frames++
          state.peakDraws = Math.max(state.peakDraws, state.draws)
          state.peakTris = Math.max(state.peakTris, state.tris)
          state.ms = t - start
          state.draws = state.tris = 0
        }
        requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
    })
    await page.goto(url)
    await page.getByRole('button', { name: 'New run' }).waitFor()
    await page.evaluate(() => document.fonts.ready)
    await snap('title')
    await checkMark()
    for (const name of ['Settings', 'Credits', 'Postcards', 'Past runs']) {
      await menu(name)
      await checkMark()
      await menu('Back')
    }
    await menu('New run')
    await checkMark()
    await page.locator('#seed').fill('biju-4821')
    await menu('Start driving')
    await page.locator('#sign').getByText('Asambosti').waitFor()
    await checkMark()
    const initial = await page.evaluate(() =>
      performance.getEntriesByType('resource').reduce((a, e) => a + e.transferSize, 0),
    )
    console.log(platform, 'initial bytes', initial)
    assert.ok(initial < 5_000_000)
    await snap('start')
    await menu('E · Stop here')
    await snap('offers')
    await checkMark()
    const choices = await page.locator('.offer .t-title').allTextContents()
    assert.deepEqual(choices.slice(0, 2), ['Two students to Manikchhari', '2 people to Tabalchhari'])
    const job = page
      .locator('.offer')
      .filter({ hasText: /people|teacher|students|fruit|clerk|nurse|family|carpenter|weaver/i })
    await ((await job.count()) ? job.first() : page.locator('.offer').first()).click()
    if (duration >= 15000)
      await page
        .locator('#strip')
        .getByText(/Take to|Photos at|Stop at/)
        .waitFor({ timeout: 45000 })
    else await page.waitForTimeout(duration * 0.25)
    if (phone) {
      const rect = await page.locator('#gas').boundingBox()
      await page.mouse.move(rect.x + 16, rect.y + 24)
      await page.mouse.down()
    } else await page.keyboard.down('w')
    await page.waitForTimeout(Math.min(duration * 0.25, 5000))
    await snap('play')
    await page.waitForTimeout(Math.max(0, duration - Math.min(duration * 0.25, 5000)))
    if (phone) await page.mouse.up()
    else await page.keyboard.up('w')
    await page.keyboard.press('Escape')
    await page.getByText('Paused', { exact: true }).waitFor()
    await snap('pause')
    await checkMark()
    const read = () =>
      page.evaluate(
        () =>
          ['a', 'b']
            .map((k) => JSON.parse(localStorage.getItem('rangamati.run.' + k)))
            .filter(Boolean)
            .sort((a, b) => b.n - a.n)
            .map((x) => JSON.parse(x.body))[0],
      )
    const before = await read()
    const metrics = await page.evaluate(() => window.reading)
    console.log(
      platform,
      'fps',
      ((metrics.frames * 1000) / metrics.ms).toFixed(1),
      metrics,
      'distance',
      before.pose.dist,
      'aboard',
      before.aboard,
    )
    assert.ok(before.pose.dist > 0)
    if (duration >= 15000) assert.ok(before.aboard.people > 0)
    await page.reload()
    await menu(/Resume/)
    await page.locator('#helm').waitFor()
    const after = await read()
    for (const key of ['job', 'money', 'aboard', 'stage', 'seed', 'fuel'])
      assert.deepEqual(before[key], after[key])
    assert.equal(before.pose.x, after.pose.x)
    assert.equal(before.pose.z, after.pose.z)
    await page.keyboard.press('m')
    await page.locator('.chart').waitFor()
    await snap('chart')
    await checkMark()
    await menu('Back')
    await page.keyboard.press('Escape')
    await menu('About the lake')
    await checkMark()
    assert.deepEqual(errors, [])
    console.log(platform, 'OK')
  } finally {
    await browser.close()
  }
}
for (const platform of process.argv.slice(2).length ? process.argv.slice(2) : ['chrome', 'chrome-phone'])
  await play(platform)
