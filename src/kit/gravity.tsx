'use client'

import { useId, useLayoutEffect, useRef, type ReactNode, type PointerEvent } from 'react'
import { Button } from '@ui-sdk/react/button'
import {
  pointWeights,
  useGravity,
  weightPoint,
  type GravityItem,
  type GravityOptions,
  type GravityState,
} from './_gravity'
import { mountGravity } from './_gravity-scene'
import './gravity.css'

export {
  useGravity,
  type GravityOptions,
  type GravityItem,
  type GravityWeights,
  type GravityState,
} from './_gravity'

type Axes = readonly [string, string, string]
export type GravityPadProps = {
  gravity: GravityState
  axes: Axes
  label?: string
  className?: string
}

const vertices = [
  [50, 0],
  [0, 100],
  [100, 100],
] as const

export function GravityPad({ gravity, axes, label = 'Preferences', className = '' }: GravityPadProps) {
  const help = useId()
  const { x, y } = weightPoint(gravity.weights)
  const pointer = useRef<number | null>(null)
  const measure = (e: PointerEvent<HTMLDivElement>) => {
    if (pointer.current !== e.pointerId) return
    const rect = e.currentTarget.getBoundingClientRect()
    if (rect.width && rect.height)
      gravity.setWeights(
        pointWeights((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height),
      )
  }
  const release = (e: PointerEvent<HTMLDivElement>) => {
    if (pointer.current === e.pointerId) pointer.current = null
  }
  const description = axes
    .map((axis, i) => axis + ' ' + Math.round(gravity.weights[i] * 100) + '%')
    .join(', ')
  return (
    <div className={'fm-gravity-pad ' + className} role="group" aria-label={label} data-orbit-still="">
      <span className="fm-gravity-sr" id={help}>
        Drag to blend preferences, or use the arrow keys. Home resets the blend.
      </span>
      <div className="fm-gravity-triangle">
        <div
          className="fm-gravity-plane"
          role="group"
          tabIndex={0}
          aria-label={description}
          aria-describedby={help}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 0.1 : 0.04
            if (e.key === 'Home') gravity.reset()
            else if (e.key === 'ArrowUp') gravity.setWeights(pointWeights(x, y - step))
            else if (e.key === 'ArrowDown') gravity.setWeights(pointWeights(x, y + step))
            else if (e.key === 'ArrowLeft') gravity.setWeights(pointWeights(x - step, y))
            else if (e.key === 'ArrowRight') gravity.setWeights(pointWeights(x + step, y))
            else return
            e.preventDefault()
          }}
          onPointerDown={(e) => {
            if (e.button !== 0 || !e.isPrimary || pointer.current !== null) return
            e.currentTarget.setPointerCapture(e.pointerId)
            pointer.current = e.pointerId
            measure(e)
          }}
          onPointerMove={measure}
          onPointerUp={release}
          onPointerCancel={release}
          onLostPointerCapture={release}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" fill="none">
            <path
              d="M50 0L0 100H100Z"
              vectorEffect="non-scaling-stroke"
              stroke="currentColor"
              opacity=".42"
            />
            {vertices.map(([vx, vy], index) => (
              <line key={index} x1={vx} y1={vy} x2={x * 100} y2={y * 100} vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          {vertices.map(([left, top], index) => (
            <i key={index} style={{ left: left + '%', top: top + '%' }} />
          ))}
          <span className="fm-gravity-puck" style={{ left: x * 100 + '%', top: y * 100 + '%' }} />
        </div>
        {axes.map((axis, i) => (
          <Button
            type="button"
            key={axis}
            className="fm-gravity-axis"
            data-axis={i}
            aria-label={axis}
            aria-pressed={gravity.weights[i] === 1}
            onClick={() => gravity.setWeights([Number(i === 0), Number(i === 1), Number(i === 2)])}
          >
            {axis}
          </Button>
        ))}
      </div>
    </div>
  )
}

type FieldOptions<T extends GravityItem> = {
  label: string
  renderItem: (item: T, active: boolean) => ReactNode
  motion?: boolean
  depth?: number
  className?: string
}
export type GravityFieldProps<T extends GravityItem> = FieldOptions<T> & { gravity: GravityState<T> }

export function GravityField<T extends GravityItem>({
  gravity,
  label,
  renderItem,
  motion = true,
  depth = 0.84,
  className = '',
}: GravityFieldProps<T>) {
  const { items, active, ranked } = gravity
  const root = useRef<HTMLDivElement>(null)
  const scene = useRef<ReturnType<typeof mountGravity> | null>(null)
  const populated = items.length > 0
  useLayoutEffect(() => {
    if (!root.current) return
    const handle = mountGravity(root.current)
    scene.current = handle
    return () => {
      handle.dispose()
      scene.current = null
    }
  }, [populated])
  useLayoutEffect(() => {
    scene.current?.update(motion, depth, gravity.weights)
  })
  if (!populated) return null
  // Keep the four closest alternatives in stable slots as their scores change.
  const members = new Set([active, ...ranked.filter((item) => item !== active).slice(0, 4)])
  const visible = items.filter((item) => members.has(item))
  const activeSlot = visible.indexOf(active)
  const advance = (delta: number) => {
    const index = (items.indexOf(active) + delta + items.length) % items.length
    gravity.select(items[index].id)
  }
  return (
    <div
      ref={root}
      className={'fm-gravity-field ' + className}
      role="group"
      aria-label={label}
      data-orbit-still=""
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          advance(event.key === 'ArrowLeft' ? -1 : 1)
          requestAnimationFrame(() => {
            root.current
              ?.querySelector<HTMLElement>('.fm-gravity-item[aria-pressed=true]')
              ?.focus({ preventScroll: true })
          })
        }
      }}
    >
      <svg className="fm-gravity-trails" viewBox="0 0 800 500" preserveAspectRatio="none" aria-hidden="true">
        <ellipse cx="400" cy="249" rx="389" ry="116" transform="rotate(-9 400 249)" />
        <circle cx="232" cy="385" r="3.2" />
        <circle cx="660" cy="119" r="3" />
      </svg>
      {visible.map((item, i) => (
        <Button
          key={item.id}
          type="button"
          className="fm-gravity-item"
          data-slot-index={item === active ? 0 : i || activeSlot}
          data-weights={item.weights.join(',')}
          title={item === active && depth > 0 ? 'Drag to tilt ' + item.label : item.label}
          aria-label={item.label}
          aria-pressed={item === active}
          onClick={() => {
            if (item !== active) gravity.select(item.id)
          }}
        >
          {renderItem(item, item === active)}
        </Button>
      ))}
      <span className="fm-gravity-sr" aria-live="polite">
        {active.label}
      </span>
      {items.length > 5 && (
        <div className="fm-gravity-nav">
          <Button type="button" aria-label={'Previous in ' + label} onClick={() => advance(-1)}>
            ←
          </Button>
          {items.indexOf(active) + 1} / {items.length}
          <Button type="button" aria-label={'Next in ' + label} onClick={() => advance(1)}>
            →
          </Button>
        </div>
      )}
    </div>
  )
}

export type GravityProps<T extends GravityItem> = GravityOptions<T> & FieldOptions<T> & { axes: Axes }
export function Gravity<T extends GravityItem>({
  label,
  axes,
  renderItem,
  motion,
  depth,
  className = '',
  ...options
}: GravityProps<T>) {
  const gravity = useGravity(options)
  if (!gravity.items.length) return null
  return (
    <div className={'fm-gravity ' + className}>
      <div className="fm-gravity-layout">
        <GravityPad gravity={gravity} label={label + ' preferences'} axes={axes} />
        <GravityField gravity={gravity} {...{ label, renderItem, motion, depth }} />
        <strong>{gravity.active.label}</strong>
      </div>
    </div>
  )
}
