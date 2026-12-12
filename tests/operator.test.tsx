import { expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { initialCall, callers, callReducer, type CallAction } from '../src/kit/_calls'
import { OperatorDesk } from '../src/kit/_operator'
import { BitcoinDCA } from '../src/kit/_investing'

const play = (...steps: CallAction[]) => steps.reduce(callReducer, initialCall)
const tick: CallAction[] = Array(10).fill('tick')
test('incoming calls require availability and an active call survives the power control', () => {
  expect(play('answer', 'decline', 'reply')).toEqual(initialCall)
  expect(play('power').phase).toBe('incoming')
  expect(play('power', 'power')).toEqual(initialCall)
  const live = play('power', 'answer')
  expect(live.phase).toBe('connected')
  expect(live.lines).toEqual([{ you: false, text: callers[0].turns[0][0], at: 0 }])
  expect(callReducer(live, 'power')).toEqual(live)
})
test('hold pauses both the operator timer and incoming transcript', () => {
  const held = play('power', 'answer', 'tick', 'hold')
  expect(held.phase).toBe('held')
  expect(held.seconds).toBe(1)
  expect(['reply' as const, ...tick].reduce(callReducer, held)).toEqual(held)
  const next = play('power', 'answer', 'hold', ...tick, 'hold', ...tick)
  expect(next.turn).toBe(1)
  expect(next.lines.at(-1)).toEqual({ text: callers[0].turns[1][0], at: 10, you: false })
})
test('suggestions advance the script and stop after the last reply', () => {
  const call = play('power', 'answer', 'reply', 'reply', 'reply')
  expect(call.lines.map((l) => l.text)).toEqual(callers[0].turns.flat())
  expect(callReducer(call, 'reply')).toEqual(call)
  const ended = callReducer(call, 'end')
  expect(ended.phase).toBe('ended')
  expect(ended.lines).toEqual(call.lines)
  expect(callReducer(ended, 'tick')).toEqual(ended)
  expect(callReducer(ended, 'next')).toEqual({ ...initialCall, index: 1, phase: 'incoming' })
})
test('decline advances through the demo queue and going offline clears the previous transcript', () => {
  const declined = play('power', 'decline')
  expect(declined.phase).toBe('declined')
  expect(callReducer(declined, 'power')).toEqual({ ...initialCall, index: 1 })
  expect(play('power', 'decline', 'next', 'decline', 'next', 'answer', 'end', 'power')).toEqual(initialCall)
})
test('both blocks have useful initial content without a browser or audio permissions', () => {
  const crm = renderToStaticMarkup(<OperatorDesk />)
  expect(crm).toContain('Call availability')
  expect(crm).toContain('Test audio')
  expect(crm).toContain('Suggested opening')
  expect(crm).not.toContain('Test microphone')
  const dca = renderToStaticMarkup(<BitcoinDCA />)
  expect(dca).toContain('data-series="cash"')
  expect(dca).toContain('data-series="bitcoin"')
  expect(dca).toContain('$11,000')
  expect(dca).toContain('$12,880.49')
})
