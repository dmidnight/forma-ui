'use client'

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { SpaceCamera, clamp, ease } from './_space-camera'
import { createCosmos } from './_cosmos'
import './_space.css'

export type SpaceProps = {
  children: ReactNode
  accent?: string
  depth?: number
  motion?: boolean
  away?: boolean
  className?: string
}

// The camera belongs to the page. A mounted Orbit supplies its continuous azimuth
// and pointer offsets, so the sky and the interface move in the same frame.
export function Space({
  children,
  accent = '#ff702f',
  depth = 0.84,
  motion = true,
  away = false,
  className = '',
}: SpaceProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const view = useRef({ orbit: 0, x: 0, y: 0 })
  const settings = useRef({ accent, depth, motion, away })
  const invalidate = useRef(() => {})
  useEffect(() => {
    settings.current = { accent, depth: clamp(depth, 0, 1), motion, away }
    invalidate.current()
  }, [accent, depth, motion, away])
  useEffect(() => {
    const node = canvas.current!
    let cosmos: ReturnType<typeof createCosmos> | undefined
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let id = 0,
      t = 0,
      last = 0,
      transition = Number(settings.current.away),
      w = 0,
      h = 0
    function request() {
      if (!id && !document.hidden) id = requestAnimationFrame(render)
    }
    function render(now: number) {
      id = 0
      const options = settings.current
      const moving = options.motion && !media.matches
      if (moving && now - last < 30) {
        request()
        return
      }
      const dt = Math.min(64, now - last)
      last = now
      if (moving) t += dt * 0.001
      transition = ease(transition, Number(options.away), moving ? 1 - Math.exp(-dt / 190) : 1)
      if (w && h) {
        // Let the controls paint before allocating the full-screen WebGL scene.
        cosmos ??= createCosmos(node)
        cosmos.render({
          ...view.current,
          width: w,
          height: h,
          time: t,
          accent: options.accent,
          depth: options.depth,
          away: transition,
        })
      }
      if (moving && (!options.away || transition !== 1)) request()
    }
    const resize = new ResizeObserver(([entry]) => {
      w = Math.round(entry.contentRect.width)
      h = Math.round(entry.contentRect.height)
      request()
    })
    resize.observe(node)
    media.addEventListener('change', request)
    document.addEventListener('visibilitychange', request)
    invalidate.current = request
    return () => {
      cancelAnimationFrame(id)
      resize.disconnect()
      media.removeEventListener('change', request)
      document.removeEventListener('visibilitychange', request)
      cosmos?.dispose()
    }
  }, [])
  return (
    <SpaceCamera.Provider value={view}>
      <div
        className={'fm-space ' + className}
        data-away={away}
        style={{ '--fm-accent': accent, '--fm-depth': depth } as CSSProperties}
        data-fm-motion={motion ? 'on' : 'off'}
      >
        <canvas aria-hidden="true" ref={canvas} className="fm-cosmos" />
        {children}
      </div>
    </SpaceCamera.Provider>
  )
}
