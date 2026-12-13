// With playwright-core and its WebKit and Chromium browsers installed, run
// bun tests/gravity.browser.mjs [site-url] against a running build.
import assert from 'node:assert/strict'

const { webkit, chromium } = require(process.env.PW_CORE || 'playwright-core')
const site = process.argv[2] || 'http://127.0.0.1:5173/'
const active = '.fm-gravity-item[aria-pressed="true"]'
const selected = (root) => root.locator(active).getAttribute('aria-label')
const button = (page, name) => page.getByRole('button', { name, exact: true })

for (const engine of [webkit, chromium]) {
  const browser = await engine.launch()
  try {
    for (const compact of [false, true]) {
      const viewport = compact ? { width: 390, height: 844 } : { width: 1440, height: 900 }
      const page = await browser.newPage({ viewport, hasTouch: compact, deviceScaleFactor: compact ? 2 : 1 })
      page.setDefaultTimeout(8000)
      const errors = []
      page.on('pageerror', (error) => errors.push(error.message))
      const open = (hash) => page.goto(new URL(hash, site).href)
      const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)

      if (!compact) {
        await open('#examples/pace')
        const plane = page.locator('.fm-gravity-plane')
        assert.match(await selected(page), /Ridge/)
        await page.waitForFunction(() => {
          const shoes = [...document.querySelectorAll('.fm-gravity-item img')]
          return shoes.length === 5 && shoes.every((shoe) => shoe.naturalWidth > 0)
        })
        const satellite = page.locator('.fm-gravity-item[aria-pressed="false"]').first()
        const name = await satellite.getAttribute('aria-label')
        await satellite.click()
        assert.equal(await selected(page), name)
        await plane.press('Home')
        assert.match(await selected(page), /Ridge/)
        const blend = await plane.getAttribute('aria-label')
        await plane.press('Shift+ArrowUp')
        assert.notEqual(await plane.getAttribute('aria-label'), blend)
        for (const [axis, match] of [
          ['Trail', /Grove/],
          ['Road', /Aero/],
          ['Everyday', /Ember/],
        ]) {
          await button(page, axis).click()
          assert.match(await selected(page), match)
        }

        // Start low inside the triangle, then drag to the top vertex.
        const { x, y, width, height } = await plane.boundingBox()
        await page.mouse.move(x + width / 2, y + height * 0.85)
        await page.mouse.down()
        assert.doesNotMatch(await selected(page), /Grove/)
        await page.mouse.move(x + width / 2, y + 1, { steps: 10 })
        await page.mouse.up()
        assert.match(await selected(page), /Grove/)
        assert(await fits(), 'Pace must fit the viewport')

        await button(page, 'Compare').click()
        await page.getByRole('combobox', { name: 'Compare with' }).selectOption('aero')
        await button(page, 'Choose Aero 03').click()
        assert(await button(page, 'Add to bag').isDisabled())
        await button(page, 'US 8.5').click()
        await button(page, 'Add to bag').click()
        await button(page, 'Increase Aero 03 size 8.5').click()
        assert.match(await page.getByRole('dialog').innerText(), /Subtotal \$290/)
        await button(page, 'Continue shopping').click()
        assert.equal(await selected(page), 'Aero 03')
      } else {
        await open('#examples/away')
        assert.equal(await selected(page), 'Santorini')
        await button(page, 'Culture').tap()
        assert.equal(await selected(page), 'Kyoto')
        assert(await fits(), 'Away must fit the viewport')

        await button(page, 'Save Kyoto').tap()
        await page.reload()
        await button(page, 'Saved trips').tap()
        await button(page, 'Open Kyoto itinerary').tap()
        const trip = page.getByRole('dialog', { name: 'Kyoto itinerary' })
        await trip.waitFor()
        assert.equal(await trip.getByRole('listitem').count(), 3)
        await button(trip, 'Close').tap()

        await open('#components/preview/gravity')
        const preview = page.getByRole('dialog', { name: 'Gravity' })
        const before = await selected(preview)
        await preview.locator(active).press('ArrowRight')
        assert.notEqual(await selected(preview), before)
        assert(await preview.evaluate((el) => el.scrollWidth <= el.clientWidth), 'Preview must fit the dialog')
        assert(await fits(), 'Components must fit the viewport')
      }
      assert.deepEqual(errors, [])
      console.log(`${engine.name()} Gravity ${viewport.width}px passed`)
      await page.close()
    }
  } finally {
    await browser.close()
  }
}
