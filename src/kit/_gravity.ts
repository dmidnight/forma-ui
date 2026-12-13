'use client'

import { useLayoutEffect, useMemo, useRef, useState } from 'react'

/** Relative strengths at the top, bottom-left and bottom-right of the pad. */
export type GravityWeights = readonly [number, number, number]
export type GravityItem = { id: string; label: string; weights: GravityWeights }
export type GravityOptions<T extends GravityItem = GravityItem> = {
  items: readonly T[]
  defaultWeights?: GravityWeights
  weights?: GravityWeights
  onWeightsChange?: (weights: GravityWeights) => void
  defaultValue?: string
  value?: string
  onValueChange?: (id: string) => void
}
export type GravityState<T extends GravityItem = GravityItem> = {
  items: readonly T[]
  ranked: readonly T[]
  /** Read after checking items.length when loading a dynamic collection. */
  active: T
  weights: GravityWeights
  setWeights: (weights: GravityWeights) => void
  select: (id: string) => void
  reset: () => void
}

const center: GravityWeights = [1 / 3, 1 / 3, 1 / 3]
const positive = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0)
const clamp = (n: number) => Math.max(0, Math.min(n, 1))

export function normalizeWeights(weights: GravityWeights): GravityWeights {
  const [a, b, c] = weights.map(positive)
  const total = a + b + c
  if (!total) return center
  if (!Number.isFinite(total)) {
    const max = Math.max(a, b, c)
    return normalizeWeights([a / max, b / max, c / max])
  }
  return [a / total, b / total, c / total]
}

export function weightPoint(weights: GravityWeights) {
  const [top, left, right] = normalizeWeights(weights)
  return { x: top / 2 + right, y: left + right }
}

export function pointWeights(x: number, y: number): GravityWeights {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return center
  if (y >= 1) return [0, 1 - clamp(x), clamp(x)]
  const dx = x - 0.5
  if (Math.abs(dx) <= y / 2) return [1 - y, y / 2 - dx, y / 2 + dx]
  // Project onto the nearest sloping edge with direction (±0.5, 1).
  const t = clamp((Math.abs(dx) / 2 + y) / 1.25)
  return dx < 0 ? [1 - t, t, 0] : [1 - t, 0, t]
}

/** Each preference has equal influence, independent of the rendered pad's aspect ratio. */
export function rankGravity<T extends GravityItem>(items: readonly T[], weights: GravityWeights): T[] {
  const [a, b, c] = normalizeWeights(weights)
  return items
    .map((item) => {
      const [x, y, z] = normalizeWeights(item.weights)
      const distance = (x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2
      return { item, distance }
    })
    .sort((a, b) => (Math.abs(a.distance - b.distance) < 1e-12 ? 0 : a.distance - b.distance))
    .map(({ item }) => item)
}

const same = (a: GravityWeights, b: GravityWeights) => a.every((n, i) => Math.abs(n - b[i]) < 1e-12)

export function useGravity<T extends GravityItem>({
  items,
  defaultWeights,
  weights: controlled,
  onWeightsChange,
  defaultValue,
  value,
  onValueChange,
}: GravityOptions<T>): GravityState<T> {
  const [initial] = useState(() => ({
    weights: normalizeWeights(defaultWeights ?? controlled ?? center),
    id: defaultValue ?? value,
  }))
  const [local, setLocal] = useState(initial)
  const weights = useMemo(
    () => (controlled ? normalizeWeights(controlled) : local.weights),
    [controlled, local.weights],
  )
  const ranked = useMemo(() => rankGravity(items, weights), [items, weights])
  const id = value ?? (same(weights, local.weights) ? local.id : undefined)
  const active = items.find((item) => item.id === id) ?? ranked[0]

  // Multiple pointer samples can arrive before React commits the next selection.
  const last = useRef({ id: active?.id, weights })
  useLayoutEffect(() => {
    last.current.id = active?.id
  }, [active?.id])
  useLayoutEffect(() => {
    last.current.weights = weights
  }, [weights])

  function apply(next: GravityWeights, selection?: T) {
    const id = selection?.id
    const previous = last.current
    const match = selection ?? (onValueChange && !same(next, weights) ? rankGravity(items, next) : ranked)[0]
    last.current = { weights: next, id: match?.id }
    setLocal((old) => (old.id === id && same(old.weights, next) ? old : { weights: next, id }))
    if (!same(next, previous.weights)) onWeightsChange?.(next)
    if (match && previous.id !== match.id) onValueChange?.(match.id)
  }

  return {
    items,
    ranked,
    active,
    weights,
    setWeights: (next) => apply(normalizeWeights(next)),
    select: (id) => {
      const item = items.find((item) => item.id === id)
      if (item) apply(last.current.weights, item)
    },
    reset: () => apply(initial.weights, items.find((item) => item.id === initial.id)),
  }
}
