'use client'

import { useEffect, useRef } from 'react'

const size = 108
const glow = (d: number) => 1 / (1 + d * d)
const band = (d: number) => 0.47 * glow(d * 5.85) + 0.92 * glow(d * 25) + 0.44 * glow((d - 0.12) * 38)

// Shade the visible hemisphere directly. Rotating its normals makes the
// filaments wrap around the silhouette without another WebGL context.
function shade(pixels: Uint8ClampedArray, t: number, active: boolean) {
  const c = Math.cos(t)
  const s = Math.sin(t)
  const pulse = active ? 1.2 + 0.15 * Math.sin(4 * t) : 1
  let i = 0
  for (let row = 0; row < size; row++) {
    const y = (row + 0.5 - size / 2) / (size * 0.43)
    const curl = 0.33 * Math.cos(4 * y + t)
    for (let col = 0; col < size; col++) {
      const x = (col + 0.5 - size / 2) / (size * 0.43)
      const r = x * x + y * y
      if (r > 1) {
        pixels[i++] = 108
        pixels[i++] = 113
        pixels[i++] = 255
        pixels[i++] = r < 1.35 ? 184 * glow(19 * (r - 1)) : 0
        continue
      }
      const z = Math.sqrt(1 - r)
      const u = c * x - s * z
      const v = s * x + c * z
      const energy = (0.68 + 0.36 * r) * pulse
      const cyan = energy * band(y + 0.56 * x + 0.43 * Math.sin(3.6 * u - 1.3 * v + t) + 0.22)
      const pink = energy * band(y - 0.53 * x - 0.42 * Math.sin(3.2 * v + 1.6 * u - t) - 0.29)
      const violet = energy * band(0.56 * u + 0.5 * v - curl)
      const gleam = glow((r - 0.74) * 17) * glow((x - y - 0.3) * 3) * Math.max(0, -y)
      const rim = 1.28 * gleam + glow(z * 3.8) * (1.18 - 0.38 * (x + y))
      pixels[i++] = 10 + 48 * cyan + 219 * pink + 103 * violet + 143 * rim
      pixels[i++] = 12 + 203 * cyan + 79 * pink + 84 * violet + 171 * rim
      pixels[i++] = 29 + 221 * cyan + 182 * pink + 246 * violet + 240 * rim
      pixels[i++] = 255
    }
  }
}

export function AssistantOrb({ active = false, motion = true }: { active?: boolean; motion?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const phase = useRef(0.8)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const image = ctx.createImageData(size, size)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const panels: HTMLElement[] = []
    let frame = 0
    let last = 0
    let intersecting = false
    let visible = false
    let animate = false

    const tick = (now: number) => {
      if (!last || now - last >= 32) {
        if (animate && last) phase.current += Math.min(80, now - last) * (active ? 0.0015 : 0.00032)
        last = now
        shade(image.data, phase.current, active)
        ctx.putImageData(image, 0, 0)
      }
      if (animate) frame = requestAnimationFrame(tick)
    }
    function sync() {
      const shown =
        intersecting &&
        !document.hidden &&
        !panels.some(
          (panel) => panel.style.visibility === 'hidden' || panel.inert || panel.ariaHidden === 'true',
        )
      const spin =
        shown &&
        motion &&
        !reduced.matches &&
        !panels.some((panel) => panel.dataset.front === 'false') &&
        !canvas.closest('[data-fm-motion="off"]')
      if (visible === shown && animate === spin) return
      visible = shown
      animate = spin
      cancelAnimationFrame(frame)
      last = 0
      if (visible) frame = requestAnimationFrame(tick)
    }
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting
      sync()
    })
    observer.observe(canvas)
    const changes = new MutationObserver(sync)
    for (let node = canvas.parentElement; node; node = node.parentElement) {
      const attributeFilter = ['data-fm-motion']
      if (node.classList.contains('fm-orbit-object')) {
        panels.push(node)
        attributeFilter.push('inert', 'style', 'aria-hidden', 'data-front')
      }
      changes.observe(node, { attributeFilter })
    }
    document.addEventListener('visibilitychange', sync)
    reduced.addEventListener('change', sync)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      changes.disconnect()
      document.removeEventListener('visibilitychange', sync)
      reduced.removeEventListener('change', sync)
    }
  }, [active, motion])
  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      aria-hidden="true"
      style={{ display: 'block', width: 42, height: 42, flex: 'none', pointerEvents: 'none' }}
    />
  )
}
