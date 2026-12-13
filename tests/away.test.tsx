import { expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { Away } from '../src/kit/_away'
import { Island } from '../src/kit/_away-island'

test('Away renders five selectable destinations with an initial itinerary action', () => {
  const html = renderToStaticMarkup(<Away motion={false} />)
  for (const name of ['Santorini', 'Bora Bora', 'Kyoto', 'Marrakech', 'Zermatt']) {
    expect(html).toContain(`aria-label="${name}"`)
  }
  expect(html.match(/class="aw-island"/g)).toHaveLength(5)
  expect(html).toContain('aria-label="Save Santorini"')
  expect(html).toContain('View trip')
})

test('repeating a destination in the itinerary keeps SVG gradients local to each island', () => {
  const html = renderToStaticMarkup(
    <>
      <Island place="santorini" />
      <Island place="santorini" />
    </>,
  )
  const ids = new Set<string>()
  for (const [svg] of html.matchAll(/<svg.*?<\/svg>/gs)) {
    const gradients = [...svg.matchAll(/Gradient id="([^"]+)"/g)].map((match) => match[1])
    expect(gradients.length).toBeGreaterThan(0)
    for (const id of gradients) {
      expect(ids.has(id)).toBe(false)
      ids.add(id)
    }
    for (const [, ref] of svg.matchAll(/url\(#([^)]+)\)/g)) {
      expect(gradients).toContain(ref)
    }
  }
  expect(ids.size).toBeGreaterThan(0)
})
