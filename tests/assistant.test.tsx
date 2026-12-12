import { expect, test } from 'bun:test'
import { renderToString } from 'react-dom/server'
import { Assistant, type AssistantMessage } from '../src/kit/assistant'
import { studioReply } from '../src/kit/_studio-assistant'
import { tracks } from '../src/kit/_art'
import { Showcase } from '../src/kit/_showcase'

const audio = Object.freeze({ index: 0, bass: 52, treble: 64, volume: 68 })

test('a structured assistant reply renders a local control and keeps user input as text', () => {
  const messages: AssistantMessage<{ value: number }>[] = [
    { role: 'user', text: '<b>Show level</b>' },
    { role: 'assistant', text: 'Adjust this channel.', ui: { value: 65 } },
  ]
  const html = renderToString(
    <Assistant
      name="Echo"
      motion={false}
      initialMessages={messages}
      renderUI={(ui) => <input aria-label="Level" type="range" defaultValue={ui.value} />}
      respond={() => {
        throw new Error('Rendering a sample should not submit a prompt')
      }}
    />,
  )
  expect(html).toContain('role="log"')
  expect(html).toContain('&lt;b&gt;Show level&lt;/b&gt;')
  expect(html).toContain('aria-label="Ask Echo"')
  expect(html).toContain('aria-label="Level"')
  expect(html).toContain('value="65"')
})

test('track follow-ups use conversation history and wrap at the end of the library', () => {
  const first = studioReply('Play Pale Orbit', [], audio)
  expect(first.ui).toEqual({ kind: 'track', index: tracks.length - 1 })
  const second = studioReply(
    'Another track',
    [
      { role: 'assistant', ...first },
      { role: 'user', text: 'My stats' },
    ],
    audio,
  )
  expect(second.ui).toEqual({ kind: 'track', index: 0 })
  expect(studioReply('What is playing?', [], audio).ui).toEqual({ kind: 'track', index: audio.index })
  expect(studioReply('Something faster', [], audio).ui).toEqual({ kind: 'track', index: 2 })
})

test('playlist suggestions are playable studio tracks ordered by mood', () => {
  const slow = studioReply('A mellow playlist', [], audio).ui
  const fast = studioReply('Upbeat songs', [], audio).ui
  expect(slow).toEqual({ kind: 'playlist', indices: [3, 0, 4] })
  expect(fast).toEqual({ kind: 'playlist', indices: [2, 1, 4] })
})

test('mix suggestions describe live state and leave changes to the controls', () => {
  const volume = studioReply('Set volume to 35%', [], audio)
  expect(volume.text).toContain('68%')
  expect(volume.ui).toEqual({ kind: 'level', field: 'volume', target: 35 })
  expect(studioReply('Mute', [], audio).ui).toEqual({ kind: 'level', field: 'volume', target: 0 })
  expect(studioReply('Bass 164', [], audio).ui).toEqual({ kind: 'level', field: 'bass', target: undefined })
  expect(studioReply('A warmer mix', [], audio).ui).toEqual({ kind: 'mix', preset: 'Deep bass' })
  expect(studioReply('How about echo?', [], audio).ui).toEqual({ kind: 'echo' })
  expect(studioReply('My monthly stats', [], audio).ui).toEqual({ kind: 'stats', period: 'Month' })
  expect(studioReply('Tell me a story', [], audio).ui).toBeUndefined()
})

test('a custom layout can read the same mixer and player settings as the assistant', () => {
  renderToString(
    <Showcase
      renderPanels={(panels) => {
        expect(panels.audio).toMatchObject(audio)
        expect(panels.audio.index).toBe(panels.index)
        expect(panels.audio.playing).toBe(false)
        expect(panels.audio.preset).toBe('Studio')
        return null
      }}
    />,
  )
})
