import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const url = process.env.URL ?? 'http://localhost:4248/'
const browser = await chromium.launch({ channel: 'chrome' })
const context = await browser.newContext()
const errors = []
context.on('weberror', (event) => errors.push(event.error().message))
async function visit() {
  const tab = await context.newPage()
  tab.setDefaultTimeout(30000)
  tab.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await tab.goto(url)
  await tab.getByRole('button', { name: 'New run' }).waitFor()
  return tab
}
const newest = (tab) =>
  tab.evaluate(() => {
    const slots = ['a', 'b']
      .map((key) => JSON.parse(localStorage.getItem('rangamati.run.' + key)))
      .filter(Boolean)
    return JSON.parse(slots.sort((a, b) => b.n - a.n)[0].body)
  })
try {
  const playing = await visit()
  await playing.getByRole('button', { name: 'New run' }).click()
  await playing.locator('#seed').fill('biju-4821')
  await playing.getByRole('button', { name: 'Start driving' }).click()
  await playing.getByRole('button', { name: 'E · Stop here' }).click()
  await playing.locator('.offer').first().click()
  await playing.locator('#strip').getByText('Take to Manikchhari').waitFor()
  await playing.keyboard.down('w')
  await playing.waitForTimeout(3500)
  // Close while moving without entering pause, then restore a distinct tab in the same profile.
  await playing.close()
  const resumed = await visit()
  const snapshot = await newest(resumed)
  assert.ok(snapshot.pose.dist > 0)
  assert.equal(snapshot.aboard.people, 2)
  await resumed.getByRole('button', { name: /Resume/ }).click()
  await resumed.locator('#strip').getByText('Take to Manikchhari').waitFor()
  const restored = await newest(resumed)
  for (const key of ['pose', 'job', 'money', 'aboard', 'stage', 'fuel'])
    assert.deepEqual(snapshot[key], restored[key])
  assert.deepEqual(errors, [])
  console.log('Moving tab closed and reopened with two students aboard at', snapshot.pose.dist, 'm')
} finally {
  await browser.close()
}
