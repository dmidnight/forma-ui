import { expect, test } from 'bun:test'
import { useState } from 'react'
import { renderToString } from 'react-dom/server'
import {
  normalizeWeights,
  pointWeights,
  rankGravity,
  useGravity,
  weightPoint,
  type GravityOptions,
  type GravityState,
  type GravityWeights,
} from '../src/kit/_gravity'

const items = [
  { id: 'trail', label: 'Ridge', weights: [100, 0, 0] },
  { id: 'road', label: 'Sprint', weights: [0, 1, 0] },
  { id: 'daily', label: 'Walk', weights: [0, 0, 1] },
] as const

test('pad positions round-trip normalized preferences in top, left, right order', () => {
  expect(weightPoint(items[0].weights)).toEqual({ x: 0.5, y: 0 })
  expect(weightPoint(items[1].weights)).toEqual({ x: 0, y: 1 })
  expect(weightPoint(items[2].weights)).toEqual({ x: 1, y: 1 })
  const { x, y } = weightPoint([4, 2, 1])
  pointWeights(x, y).forEach((n, i) => expect(n).toBeCloseTo([4 / 7, 2 / 7, 1 / 7][i], 12))
})

test('overshooting the triangle slides along the nearest edge and stops at its vertices', () => {
  expect(pointWeights(0.5, -1)).toEqual([1, 0, 0])
  expect(pointWeights(0, 0.5)).toEqual([0.4, 0.6, 0])
  expect(pointWeights(1, 0.5)).toEqual([0.4, 0, 0.6])
  expect(pointWeights(0.25, 1.5)).toEqual([0, 0.75, 0.25])
  expect(pointWeights(10, 0)).toEqual([0, 0, 1])
})

test('invalid or zero preferences stay finite and each axis ranks equally on a tie', () => {
  expect(normalizeWeights([-3, 12, NaN])).toEqual([0, 1, 0])
  expect(normalizeWeights([1e308, 1e308, 0])).toEqual([0.5, 0.5, 0])
  expect(pointWeights(NaN, 0)).toEqual(normalizeWeights([0, 0, Infinity]))
  expect(rankGravity(items, [0, 0, 0])).toEqual([...items])
  expect(rankGravity(items, [1, 2, 2])).toEqual([items[1], items[2], items[0]])
  expect(rankGravity([], [1, 0, 0])).toEqual([])
})

// Drive a bounded series of renders in one hook instance without a browser.
function run(options: GravityOptions, ...steps: ((state: GravityState) => void)[]) {
  function Probe() {
    const [index, advance] = useState(0)
    const gravity = useGravity(options)
    if (index < steps.length) {
      steps[index](gravity)
      advance(index + 1)
    }
    return null
  }
  renderToString(<Probe />)
}

test('a manual pick keeps the blend until the next pad gesture, and reset restores both defaults', () => {
  const changes: string[] = []
  const weights: GravityWeights[] = []
  run(
    {
      items,
      defaultWeights: [3, 1, 0],
      defaultValue: 'road',
      onValueChange: (id) => changes.push(id),
      onWeightsChange: (w) => weights.push(w),
    },
    (g) => {
      expect(g.active.id).toBe('road')
      g.select('daily')
    },
    (g) => {
      expect(g.active.id).toBe('daily')
      expect(g.weights).toEqual([0.75, 0.25, 0])
      expect(g.ranked[0]).toBe(items[0])
      g.setWeights([6, 2, 0])
    },
    (g) => {
      expect(g.active).toBe(items[0])
      g.setWeights([2, 1, 7])
      g.setWeights([1, 1, 8])
      g.select('missing')
    },
    (g) => {
      expect(g.active).toBe(items[2])
      g.reset()
    },
    (g) => {
      expect(g.active).toBe(items[1])
      expect(g.weights).toEqual([0.75, 0.25, 0])
    },
  )
  expect(changes).toEqual(['daily', 'trail', 'daily', 'road'])
  expect(weights).toEqual([
    [0.2, 0.1, 0.7],
    [0.1, 0.1, 0.8],
    [0.75, 0.25, 0],
  ])
})

test('controlled props stay authoritative and a missing selection falls back to the closest item', () => {
  const options: GravityOptions = { items, weights: [0, 2, 0], value: 'daily' }
  run(
    options,
    (g) => g.setWeights([1, 0, 0]),
    (g) => {
      expect(g.active).toBe(items[2])
      expect(g.weights).toEqual([0, 1, 0])
      options.items = items.slice(0, 2)
    },
    (g) => expect(g.active).toBe(items[1]),
  )
})
