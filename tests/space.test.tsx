import { expect, test } from 'bun:test'
import { renderToString } from 'react-dom/server'
import { Instruments, Orbit, Space, Wall } from '../src/kit/_space-kit'
import { Showcase } from '../src/kit/_showcase'
import { catalog } from '../src/catalog'

test('the instrument scene keeps live controls in the DOM and scopes inactive panels', () => {
  const html = renderToString(
    <Space motion={false}>
      <Instruments motion={false} />
    </Space>,
  )
  expect(html).toContain('fm-cosmos')
  expect(html).toContain('data-fm-motion="off"')
  expect(html).not.toContain('os-sky')
  expect(html).toContain('Playback position')
  expect(html).toContain('Focus Mixer')
  expect(html).toContain('Focus Assistant')
  expect(html).toContain('Astra conversation')
  expect(html).toContain('Play Celestial in chat')
  expect(html).toContain('Ask Astra')
  expect(html).toContain('Send message')
  expect(html).toContain('Previous panel')
  expect(html.match(/data-front="true"/g)).toHaveLength(1)
  expect(html.match(/data-agent-hidden=""/g)).toHaveLength(3)
  expect(html.match(/ inert=""/g)).toHaveLength(3)
})

test('a long orbit exposes a single index and wraps its neighbors across the seam', () => {
  const html = renderToString(
    <Orbit
      label="component"
      value={0}
      onValueChange={() => {}}
      items={catalog.map((item) => ({ label: item.name, content: <b>{item.slug}</b> }))}
    />,
  )
  expect(html).toContain('Focus component')
  expect(html.match(/<option /g)).toHaveLength(catalog.length)
  const panels = html.match(/<section [^>]*>/g)!
  expect(panels).toHaveLength(catalog.length)
  expect(panels.filter((p) => !p.includes('inert'))).toEqual([panels[0], panels[1], panels.at(-1)!])
  expect(renderToString(<Orbit label="none" value={0} onValueChange={() => {}} items={[]} />)).toEqual('')
})

test('the dashboard presents all eight sections on a shared background', () => {
  const html = renderToString(<Showcase page="dashboard" />)
  expect(html).toContain('os-sky')
  for (const name of ['deck', 'mixer', 'queue', 'listening', 'playlists', 'events', 'preferences', 'library']) {
    expect(html).toContain(`<section class="os-${name}">`)
  }
  expect(html).not.toContain('fm-card')
})

test('custom showcase layouts reuse controls without the regular dashboard or sky', () => {
  const html = renderToString(
    <Showcase
      renderPanels={({ mixer, player }) => (
        <Wall>
          {player}
          {mixer}
        </Wall>
      )}
    />,
  )
  expect(html).toContain('fm-wall')
  expect(html.match(/fm-card /g)).toHaveLength(2)
  expect(html).toContain('os-mixer')
  expect(html).toContain('os-deck')
  expect(html).not.toContain('os-sky')
  expect(html).not.toContain('os-grid')
  expect(html).not.toContain('os-queue')
})
