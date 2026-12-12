'use client'

import { createContext, useContext, useEffect, useRef } from 'react'
import {
  type MeshBasicMaterial,
  type PlaneGeometry,
  Mesh,
  Group,
  OrthographicCamera,
  Scene,
  WebGLRenderer,
} from 'three'
import { rect, type Model } from './studio'

export type StageProps = { accent?: string; motion?: boolean; className?: string }
export const ViewAngle = createContext(0)

let shared: WebGLRenderer | null | undefined
let instances = 0
let disposal: number | undefined
function renderer() {
  if (disposal !== undefined) {
    window.clearTimeout(disposal)
    disposal = undefined
  }
  if (shared !== undefined) return shared
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return (shared = null)
  shared = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  shared.setClearColor(0, 0)
  return shared
}

// Project the same faces through Three's transforms if WebGL2 is unavailable.
function software(c: CanvasRenderingContext2D, root: Group, dpr: number) {
  root.updateWorldMatrix(true, true)
  const layers: Mesh<PlaneGeometry, MeshBasicMaterial>[] = []
  root.traverseVisible((m) => {
    if (m instanceof Mesh && m.material.map) layers.push(m as Mesh<PlaneGeometry, MeshBasicMaterial>)
  })
  layers.sort((a, b) => a.renderOrder - b.renderOrder)
  for (const layer of layers) {
    const m = layer.matrixWorld.elements
    c.save()
    c.translate(c.canvas.width / 2, c.canvas.height / 2)
    c.scale(dpr, dpr)
    c.transform(m[0], -m[1], -m[4], m[5], m[12], -m[13])
    c.globalAlpha = layer.material.opacity
    const { width, height } = layer.geometry.parameters
    const base = layer.userData.solid
    if (base) {
      c.fillStyle = base.fill
      rect(c, base.w, base.h, base.r, 0, Math.max(1, -m[9] * base.depth))
      c.fill()
      rect(c, base.w, base.h, base.r)
      c.fill()
      c.strokeStyle = '#ffffff33'
      c.stroke()
    }
    c.drawImage(layer.material.map!.image as HTMLCanvasElement, -width / 2, -height / 2, width, height)
    c.restore()
  }
}

type Props = StageProps & { model: Model; value: number; labels?: readonly string[] }

export function Stage({ model, value, accent, motion = true, labels = [] }: Props) {
  const [a = '', b = '', c = ''] = labels
  const ref = useRef<HTMLCanvasElement>(null)
  const angle = useContext(ViewAngle)
  const update = useRef<(v: number, a: number) => void>(() => {})
  const current = useRef(value)
  const { width, height } = model

  useEffect(() => {
    const canvas = ref.current!
    const host = canvas.parentElement!
    const ctx = canvas.getContext('2d')!
    const gl = renderer()
    instances++
    canvas.dataset.renderer = gl ? 'webgl2' : 'software'
    const dpr = Math.max(2, Math.min(3, window.devicePixelRatio))
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    const scene = new Scene()
    const root = new Group()
    scene.add(root)
    const camera = new OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 1, 1000)
    camera.position.z = 500
    const theme = getComputedStyle(canvas)
    const inherited = theme.getPropertyValue('--fm-accent').trim()
    const render = model.build(root, accent ?? (/^#[0-9a-f]{6}$/i.test(inherited) ? inherited : '#ff621c'), [
      a,
      b,
      c,
    ])
    let depth = 1
    let allowMotion = true
    function readTheme() {
      const token = parseFloat(theme.getPropertyValue('--fm-depth'))
      depth = Number.isFinite(token) ? Math.max(0, Math.min(1, token)) : 1
      allowMotion = theme.getPropertyValue('--fm-motion').trim() !== '0'
      schedule()
    }
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const events = new AbortController()
    const { signal } = events
    let target = current.current,
      shown = target
    let x = 0,
      y = 0,
      rx = 0,
      ry = 0,
      hover = 0,
      press = 0,
      down = 0,
      over = 0
    let frame = 0,
      last = 0,
      time = 0,
      visible = true,
      first = true
    let yaw = 0,
      turn = 0

    function schedule() {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick)
    }
    function tick(now: number) {
      frame = 0
      if ((!visible && !first) || document.hidden) return
      first = false
      const animate = motion && allowMotion && !preference.matches
      const dt = Math.max(1, Math.min(42, now - last))
      last = now
      if (animate) time += dt / 1000
      let moving = false
      function ease(a: number, b: number, rate: number) {
        if (!animate || Math.abs(a - b) < 0.0009) return b
        moving = true
        return a + (b - a) * (1 - Math.exp(-dt / rate))
      }
      shown = ease(shown, target, 65)
      rx = ease(rx, animate ? x : 0, 88)
      ry = ease(ry, animate ? y : 0, 88)
      hover = ease(hover, animate ? over : 0, 90)
      press = ease(press, down, down ? 24 : 56)
      yaw = ease(yaw, turn, 55)
      root.rotation.set((-model.tilt + ry * 0.12) * depth, rx * 0.18 * depth + yaw, 0)
      const scale = 1 + (hover * 0.034 - press * 0.018) * depth
      root.scale.set(scale, scale, Math.max(0.01, scale * depth))
      render({ value: shown, target, hover, press, time })
      root.traverse((m) => {
        if (!(m instanceof Mesh) || !m.material.map) return
        let z = m.position.z
        for (let p = m.parent; p && p !== root; p = p.parent) z += p.position.z
        m.renderOrder = z
      })
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      if (gl && !gl.getContext().isContextLost()) {
        const w = canvas.width,
          h = canvas.height
        if (gl.domElement.width < w || gl.domElement.height < h)
          gl.setSize(Math.max(w, gl.domElement.width), Math.max(h, gl.domElement.height), false)
        gl.setViewport(0, 0, w, h)
        gl.render(scene, camera)
        ctx.drawImage(gl.domElement, 0, gl.domElement.height - h, w, h, 0, 0, w, h)
      } else software(ctx, root, dpr)
      if (moving || (model.animate && animate)) schedule()
    }
    const enabled = () => !host.matches(':disabled, [data-disabled], [data-pending]')
    const move = (e: PointerEvent) => {
      if (!enabled()) return
      const box = host.getBoundingClientRect()
      const norm = (n: number) => Math.max(-1, Math.min(1, n * 2 - 1))
      x = norm((e.clientX - box.left) / box.width)
      y = norm((e.clientY - box.top) / box.height)
      over = 1
      schedule()
    }
    const release = () => {
      if (!down) return
      down = 0
      schedule()
    }
    const leave = () => {
      if (!over && !down) return
      x = y = over = down = 0
      schedule()
    }
    host.addEventListener('pointerenter', move, { signal })
    host.addEventListener('pointermove', move, { signal })
    host.addEventListener(
      'pointerdown',
      () => {
        if (enabled()) {
          down = 1
          schedule()
        }
      },
      { signal },
    )
    host.addEventListener('pointerleave', leave, { signal })
    host.addEventListener('pointercancel', leave, { signal })
    host.addEventListener(
      'keydown',
      (e) => {
        if (enabled() && (e.key === ' ' || e.key === 'Enter')) {
          down = 1
          schedule()
        }
      },
      { signal },
    )
    host.addEventListener('keyup', release, { signal })
    host.addEventListener('focusout', release, { signal })
    window.addEventListener('pointerup', release, { signal })
    window.addEventListener('blur', leave, { signal })
    document.addEventListener('visibilitychange', schedule, { signal })
    preference.addEventListener('change', schedule, { signal })
    gl?.domElement.addEventListener('webglcontextrestored', schedule, { signal })
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        schedule()
      },
      { rootMargin: '100px' },
    )
    observer.observe(canvas)
    readTheme()
    const themeObserver = new MutationObserver(readTheme)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] })
    update.current = (v, a) => {
      target = v
      turn = (a * Math.PI) / 180
      schedule()
    }

    return () => {
      themeObserver.disconnect()
      events.abort()
      observer.disconnect()
      cancelAnimationFrame(frame)
      root.traverse((mesh) => {
        if (!(mesh instanceof Mesh)) return
        mesh.geometry.dispose()
        mesh.material.map?.dispose()
        mesh.material.dispose()
      })
      if (--instances === 0 && shared) {
        // An accent change or a Strict Mode remount can reuse this context.
        disposal = window.setTimeout(() => {
          shared?.dispose()
          shared?.forceContextLoss()
          shared = undefined
          disposal = undefined
        }, 150)
      }
    }
  }, [model, accent, motion, width, height, a, b, c])

  useEffect(() => {
    current.current = value
    update.current(value, angle)
  }, [value, angle, model, accent, motion, a, b, c])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      width={width}
      height={height}
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: 'translate(-50%,-50%)',
        width,
        height,
        maxWidth: 'none',
        pointerEvents: 'none',
      }}
    />
  )
}
