// With playwright-core and its WebKit and Chromium browsers installed, run
// bun tests/orbit.browser.mjs [site-url] against a running build.
import assert from 'node:assert/strict'

const { webkit, chromium } = require(process.env.PW_CORE || 'playwright-core')
const url = new URL('#studio', process.argv[2] || 'http://127.0.0.1:5173/')

for (const engine of [webkit, chromium]) {
  const browser = await engine.launch()
  try {
    for (const compact of [false, true]) {
      const viewport = compact ? { width: 390, height: 844 } : { width: 1440, height: 900 }
      const page = await browser.newPage({ viewport, deviceScaleFactor: compact || engine === webkit ? 2 : 1 })
      page.setDefaultTimeout(8000)
      await page.addInitScript(() => {
        // Delay only Orbit's initial measurements until the first paint.
        window.ResizeObserver = class extends ResizeObserver {
          observe(el, options) {
            if (!el.matches('.fm-orbit, .fm-orbit-object')) return super.observe(el, options)
            requestAnimationFrame(() => {
              if (el.matches('.fm-instruments')) {
                const front = el.querySelector('[data-front="true"]')
                window.firstOrbit = {
                  projected: el.hasAttribute('data-projected'),
                  opacity: getComputedStyle(front).opacity,
                  active: el.querySelectorAll('.fm-orbit-object:not([inert])').length,
                }
              }
              super.observe(el, options)
            })
          }
        }
      })
      await page.goto(url.href)
      const first = await page.waitForFunction(() => window.firstOrbit)
      assert.deepEqual(await first.jsonValue(), { projected: true, opacity: '1', active: compact ? 1 : 3 })

      const stage = page.locator('.fm-instruments > .fm-orbit-view')
      assert.equal(await stage.evaluate((el) => getComputedStyle(el).perspective), 'none')
      const panels = await stage.locator(':scope > section:not([inert])').evaluateAll((elements) =>
        elements.map((el) => {
          const { left, right, top, bottom } = el.getBoundingClientRect()
          const { m14, m34 } = new DOMMatrix(getComputedStyle(el).transform)
          return { left, right, top, bottom, m14, m34 }
        }),
      )
      for (const { left, right, top, bottom, m34 } of panels) {
        assert(left >= 0 && right <= viewport.width && right > left, 'Panel must fit horizontally')
        assert(top >= 0 && bottom <= viewport.height && bottom > top, 'Panel must fit vertically')
        assert(m34 < 0, 'Each panel must carry its own perspective')
      }
      if (!compact) {
        assert(panels[0].m14 < 0 && panels[2].m14 > 0, 'Side panels must face inward')
        // Sweep the light past the Assistant's right corner. A free-floating
        // streak used to widen the face's scrollable area even at rest.
        await page.mouse.move(1260, 180)
        const face = stage.locator('[aria-label="Assistant"] > .fm-orbit-face')
        await page.waitForFunction(
          (el) => parseFloat(getComputedStyle(el).getPropertyValue('--fm-glint')) > 100,
          await face.elementHandle(),
        )
        assert(await face.evaluate((el) => el.scrollWidth === el.clientWidth), 'Reflection must stay on the face')

        // The side panel must accept pointer input without taking over the carousel.
        const volume = page.getByRole('slider', { name: 'Volume', exact: true })
        const before = Number(await volume.inputValue())
        const { x, y, width, height } = await stage.locator('.os-knob .fm-slider-zone').boundingBox()
        await page.mouse.move(x + width / 2, y + height / 2)
        await page.mouse.down()
        await page.mouse.move(x + width / 2, y + height * 0.3, { steps: 5 })
        await page.mouse.up()
        assert(Number(await volume.inputValue()) > before)
        assert.equal(await stage.locator('[data-front="true"]').getAttribute('aria-label'), 'Player')
      }
      const button = (name) => page.getByRole('button', { name, exact: true })
      await button('Favorite track').click()
      assert.equal(await button('Favorite track').getAttribute('aria-pressed'), 'true')
      await button('Next panel').click()
      await page.waitForFunction(() => {
        const mixer = document.querySelector('.fm-orbit-object[aria-label="Mixer"][data-front="true"]')
        if (!mixer) return false
        const { left, right } = mixer.getBoundingClientRect()
        return Math.abs((left + right) / 2 - innerWidth / 2) < innerWidth * 0.03
      })
      console.log(`${engine.name()} ${viewport.width}px passed`)
      await page.close()
    }
  } finally {
    await browser.close()
  }
}
