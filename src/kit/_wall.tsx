'use client'

import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Euler, MathUtils, Matrix4, PerspectiveCamera } from 'three'
import './_wall.css'

export type WallProps = {
  children: ReactNode
  className?: string
  motion?: boolean
  /** Curvature and scroll depth, from a flat grid (0) to a full arc (1). */
  depth?: number
}

/** A perspective wall of live DOM surfaces. The grid owns layout and hit testing. */
export function Wall({ children, className = '', motion = true, depth }: WallProps) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const wall = ref.current!
    const theme = getComputedStyle(wall)
    const strength = MathUtils.clamp(depth ?? parseFloat(theme.getPropertyValue('--fm-depth') || '1'), 0, 1)
    if (!strength) return

    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const camera = new PerspectiveCamera()
    const lens = new Matrix4()
    const plane = new Matrix4()
    const origin = new Matrix4()
    const rotation = new Euler()
    let frame = 0
    let focal = 0
    let moving = false
    let pitchRange = 0
    let cells: { el: HTMLElement; x: number; y: number; height: number; yaw: number; z: number }[] = []

    function render() {
      frame = 0
      const top = wall.getBoundingClientRect().top
      const horizon = window.innerHeight / 2
      for (const { el, x, y, height, yaw, z } of cells) {
        const dy = moving ? top + y - horizon : 0
        // Only the visible rows need a fresh projection while scrolling.
        if (Math.abs(dy) > horizon + height / 2 + 180) {
          if (el.style.length) el.style.removeProperty('--fm-wall-projection')
          continue
        }
        const progress = Math.tanh(dy / Math.max(320, horizon))
        const pitch = -progress * pitchRange
        const distance = focal - z + focal * 0.035 * strength * progress ** 2
        const vertical = progress * 300

        // Project each plane through the same lens. Place its center on the ray
        // through its grid slot so changing depth never moves the target center.
        plane.makeRotationFromEuler(rotation.set(pitch, yaw, 0, 'YXZ'))
        plane.setPosition((x * distance) / focal, (vertical * distance) / focal, -distance)
        plane.premultiply(lens)
        // CSS applies the matrix around the cell's center, in CSS pixels.
        plane.premultiply(origin.makeTranslation(-x, -vertical, 0)).multiplyScalar(1 / distance)
        el.style.setProperty('--fm-wall-projection', 'matrix3d(' + plane.elements.join(',') + ')')
      }
    }

    function measure() {
      cancelAnimationFrame(frame)
      frame = 0
      const width = wall.clientWidth
      const height = window.innerHeight
      if (!width || !height) return
      moving = motion && !reduced.matches && !wall.closest('[data-fm-motion="off"]')
      pitchRange = strength * (width < 640 ? 0.14 : 0.075)
      focal = Math.max(1240, width * 1.4)
      camera.fov = MathUtils.radToDeg(2 * Math.atan(height / (2 * focal)))
      camera.aspect = width / height
      camera.far = focal * 4
      camera.updateProjectionMatrix()
      lens.makeScale(width / 2, height / 2, 1).multiply(camera.projectionMatrix)
      const radius = Math.max(1000, width * 0.8) / strength
      cells = Array.from(wall.children)
        .filter((el): el is HTMLElement => el instanceof HTMLElement)
        .map((el) => {
          const span = (width - el.offsetWidth) / 2
          const x = el.offsetLeft - span
          const height = el.offsetHeight
          const yaw = -Math.atan2(x, radius)
          // The center of the wall recedes, with the outside edges nearest us.
          const arc = (Math.hypot(x, radius) - Math.hypot(span, radius)) / 2
          // Leave room for the near edge when all rows use the same static horizon.
          const z = moving ? arc : arc - el.offsetWidth * 0.35 * Math.abs(Math.sin(yaw))
          return { el, x, y: el.offsetTop + height / 2, height, yaw, z }
        })
      render()
    }

    function scroll() {
      if (moving && !frame) frame = requestAnimationFrame(render)
    }
    const resize = new ResizeObserver(measure)
    function observe() {
      resize.disconnect()
      resize.observe(wall)
      for (const el of wall.children) resize.observe(el)
      measure()
    }
    const mutation = new MutationObserver(observe)
    mutation.observe(wall, { childList: true })
    observe()
    reduced.addEventListener('change', measure)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', scroll, { passive: true, capture: true })
    return () => {
      cancelAnimationFrame(frame)
      mutation.disconnect()
      resize.disconnect()
      reduced.removeEventListener('change', measure)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', scroll, true)
      for (const { el } of cells) el.style.removeProperty('--fm-wall-projection')
    }
  }, [motion, depth])
  return (
    <div ref={ref} className={'fm-wall ' + className}>
      {children}
    </div>
  )
}
