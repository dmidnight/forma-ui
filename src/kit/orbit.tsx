'use client'

import {
  useContext,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { Matrix4, Object3D, PerspectiveCamera } from 'three'
import { ChevronLeft, ChevronRight, MoveHorizontal } from 'lucide-react'
import { Button } from './button'
import { NativeSelect } from './native-select'
import { SpaceCamera, clamp, ease } from './_space-camera'
import './orbit.css'

const mod = (n: number, m: number) => ((n % m) + m) % m
const centered = (n: number, m: number) => mod(n + m / 2, m) - m / 2
export type OrbitItem = {
  /** A unique, readable name for this panel. */
  label: string
  icon?: ReactNode
  content: ReactNode
  /** Layout width in CSS pixels before projection. */
  width?: number
}
export type OrbitProps = {
  items: readonly OrbitItem[]
  label: string
  value?: number
  defaultValue?: number
  onValueChange?: (index: number) => void
  /** Occupy the viewport, listen for page navigation and steer the parent Space. */
  fullScreen?: boolean
  height?: CSSProperties['height']
  motion?: boolean
  depth?: number
  className?: string
}
const interactive =
  'button,a,input,textarea,select,summary,[role=slider],[contenteditable=true],[data-slot*="slider"],[data-slot*="select"],.fm-control,[data-orbit-still]'
const EPS = 0.0001
export function Orbit({
  items,
  label,
  value: controlled,
  defaultValue = 0,
  onValueChange: onChange,
  fullScreen = false,
  height,
  depth = 0.84,
  motion = true,
  className = '',
}: OrbitProps) {
  const space = useContext(SpaceCamera)
  const view = fullScreen ? space : null
  const count = items.length
  const [selected, setSelected] = useState(defaultValue)
  const value = clamp(Math.trunc(controlled ?? selected), 0, Math.max(0, count - 1))
  const onValueChange = useCallback(
    (index: number) => {
      if (controlled === undefined) setSelected(index)
      if (index !== value) onChange?.(index)
    },
    [controlled, value, onChange],
  )
  const [narrow, setNarrow] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const current = useRef({ value, depth, motion, onValueChange })
  const wake = useRef(() => {})
  useLayoutEffect(() => {
    current.current = { value, depth: clamp(depth, 0, 1), motion, onValueChange }
    wake.current()
  }, [value, depth, motion, onValueChange])
  useLayoutEffect(() => {
    if (!count) return
    const host = root.current!
    const stage = host.querySelector<HTMLElement>('.fm-orbit-view')!
    const panels = Array.from(stage.children) as HTMLElement[]
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const camera = new PerspectiveCamera()
    const model = new Object3D()
    const inverseY = new Matrix4().makeScale(1, -1, 1)
    const projection = new Matrix4()
    const matrix = new Matrix4()
    const heights = new Map<HTMLElement, number>()
    let id = 0,
      last = 0,
      azimuth = current.current.value,
      goal = azimuth,
      snap = false
    const floor = host.querySelector<HTMLElement>('.fm-orbit-floor')!
    const resolution = devicePixelRatio < 1.5 && !host.parentElement?.closest('.fm-orbit') ? 1.6 : 1
    // Rasterize type and controls at a higher density before projecting them.
    // Standard-DPI displays otherwise upscale the front panel's texture.
    host.style.setProperty('--orbit-density', String(resolution))
    let w = 0,
      h = 0,
      x = 0,
      y = 0,
      px = 0,
      py = 0,
      turn = 0,
      arrive = 0,
      tilt = 0
    let drag: {
      pointer: number
      start: number
      startY: number
      tilt: number
      origin: number
      stride: number
      last: number
      stamp: number
      speed: number
      distance: number
      index: number
    } | null = null
    function request() {
      if (!id && !document.hidden) id = requestAnimationFrame(draw)
    }
    function draw(now: number) {
      id = 0
      if (!w || !h) return
      const { depth: d, motion, value } = current.current
      const animated = motion && !media.matches
      const dt = Math.min(55, now - last)
      last = now
      if (!drag && (snap || mod(goal, count) !== value)) {
        // Snap to the accepted index on the nearest turn, even after a drag
        // spanning the seam or a controlled parent declining a selection.
        snap = false
        goal = count === 2 ? value : value + Math.round((goal - value) / count) * count
        // A jump from the index should not flash dozens of intervening panels.
        if (Math.abs(goal - azimuth) > 2.1) {
          azimuth = goal - Math.sign(goal - azimuth) * 1.15
          turn = 0
          arrive = 0.36
        }
      }
      const compact = fullScreen && w < 830
      const smooth = (ms: number) => (animated ? 1 - Math.exp(-dt / ms) : 1)
      px = ease(px, animated ? x : 0, smooth(136))
      py = ease(py, animated ? y : 0, smooth(136))
      arrive = ease(arrive, 0, smooth(145))
      tilt = ease(tilt, animated ? drag?.tilt || 0 : 0, smooth(drag ? 48 : 210))
      // Critically damped travel. Leave angles unwrapped across the last/first seam.
      if (drag || !animated) {
        azimuth = goal
        turn = 0
      } else {
        const k = dt / 92,
          delta = azimuth - goal,
          deltaV = (turn + delta) * k
        azimuth = goal + (delta + deltaV) * Math.exp(-k)
        turn = (turn - deltaV) * Math.exp(-k)
        if (Math.abs(azimuth - goal) < EPS && Math.abs(turn) < EPS) {
          azimuth = goal
          turn = 0
        }
      }
      if (view)
        view.current = { orbit: ((azimuth - Math.floor(count / 2)) * 5) / count, x: px, y: py + tilt * 2 }
      const focal = Math.max(fullScreen ? 760 : 340, w * 1.07)
      camera.fov = (2 * Math.atan((0.5 * h) / focal) * 180) / Math.PI
      camera.aspect = w / h
      camera.position.set(px * w * 0.047 * d, -(py * h * 0.065 + tilt * focal * 0.35) * d, focal)
      camera.lookAt(0, 0, -focal * 0.28)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      const lens = h * 0.5 * camera.projectionMatrix.elements[5]
      // WebKit can paint nested layers without the parent's perspective while
      // still hit-testing with it. Put the complete projection on each panel.
      // Map camera space to CSS pixels, with Y down and w = -z / lens.
      projection.set(
        1, 0, 0, 0,
        0, -1, 0, 0,
        0, 0, 1, lens,
        0, 0, -1 / lens, 0,
      ).multiply(camera.matrixWorldInverse)
      const spin = (2 * Math.PI) / 5
      const unit = compact ? Math.min(1.15, (h - 186) / 380) : Math.min(w / 1350, h / 820, 1.52)
      const r = fullScreen ? (compact ? 0.775 : Math.min(0.54, (0.91 * h) / w)) * w : w * 0.5
      // Keep a shared scale for all embedded panels so their apparent sizes
      // stay consistent as they travel from the foreground into the wings.
      const fit = fullScreen
        ? 1
        : Math.min(
            1.3,
            ...panels.map((el) =>
              Math.min(
                (w * (count === 1 ? 0.87 : 0.41)) / Number(el.dataset.width),
                ((h - (count === 1 ? 32 : 96)) * resolution) /
                  Math.max(1, heights.get(el) ?? el.offsetHeight),
              ),
            ),
          )
      const groundAngle = Math.acos(clamp((0.227 * h * (1 - r / (1.85 * focal))) / r, 0.12, 0.82))
      floor.style.transform =
        'translate(-50%,-50%) perspective(' +
        focal * 1.85 +
        'px) rotateX(' +
        (groundAngle + py * d * 0.016 + tilt * 0.22) +
        'rad) rotateZ(' +
        (-azimuth * 360) / count +
        'deg)'
      for (let i = 0; i < count; i++) {
        const el = panels[i]
        const relative = count === 2 ? i - azimuth : centered(i - azimuth, count)
        const dist = Math.abs(relative)
        const side = clamp(dist, 0, 1)
        const alpha = clamp(1 - (dist - 1.05) * 2.4, 0, 1)
        if (alpha === 0) {
          el.style.visibility = 'hidden'
          continue
        }
        el.style.visibility = ''
        const a = relative * spin
        const horizontal = Math.sin(a) / Math.sin(spin)
        const behind = (1 - Math.cos(a)) / (1 - Math.cos(spin))
        const width = Number(el.dataset.width)
        const height = (heights.get(el) || el.offsetHeight || 355) / resolution
        const radius = !fullScreen ? w * 0.348 : compact ? w * 0.66 : Math.min(w * 0.335, unit * 464)
        const lensDepth = (0.12 + 0.19 * d) * focal
        const zoom = !fullScreen
          ? fit
          : compact
            ? Math.min((w * 0.82) / width, (h - 258) / height, 1.26)
            : unit * (width > 420 ? 1.025 : 1.13)
        const fitSide = !fullScreen ? fit * 0.84 : compact ? zoom * 0.86 : unit * Math.min(1.15, 416 / width)
        const scale = Math.max(fullScreen ? 0.35 : 0.01, zoom + (fitSide - zoom) * side)
        const centerY = compact ? h * 0.54 : h * 0.559
        const top = !fullScreen
          ? (h - (count > 1 ? 58 : 0)) * 0.5
          : clamp(centerY, h * 0.25, Math.max(h * 0.25, h - (compact ? 126 : 120) - height * zoom * 0.52))
        const dy = h * 0.5 - top + (!fullScreen ? 0.052 : compact ? 0.02 : 0.092) * h * behind
        const z = -(behind * lensDepth + arrive * focal * 0.4)
        const offsetX = radius * (1 + lensDepth / focal) * horizontal
        model.position.set(offsetX, dy * (1 - z / focal) - h * 0.16 * arrive, z)
        model.rotation.set(
          -0.11 * d - py * 0.035 * d + arrive * 0.32,
          horizontal * (0.17 + 0.23 * d) + px * 0.045 * d,
          horizontal * (0.035 + 0.044 * d),
          'YXZ',
        )
        model.scale.setScalar(scale / resolution)
        model.updateMatrix()
        matrix.multiplyMatrices(projection, model.matrix).multiply(inverseY)
        // Normalize the homogeneous coordinates at the center of the panel.
        matrix.multiplyScalar(1 / matrix.elements[15])
        el.style.transform = 'translate(-50%, -50%) matrix3d(' + matrix.elements.join(',') + ')'
        el.style.zIndex = String(Math.round(2000 - 1000 * dist))
        el.style.opacity = String(alpha * (1 - arrive * 0.82))
        const glint = Math.round(50 - horizontal * 40 + px * 20) + '%'
        if (el.style.getPropertyValue('--fm-glint') !== glint) el.style.setProperty('--fm-glint', glint)
      }
      if (!host.hasAttribute('data-projected')) host.dataset.projected = ''
      if (
        animated &&
        (azimuth !== goal || turn !== 0 || px !== x || py !== y || arrive !== 0 || tilt !== (drag?.tilt || 0))
      )
        request()
    }
    const resize = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === host) {
          w = entry.contentRect.width
          h = entry.contentRect.height
          setNarrow(fullScreen && w < 830)
        } else heights.set(entry.target as HTMLElement, entry.contentRect.height)
      }
      request()
    })
    // Place the live controls before the first paint, even when the first
    // ResizeObserver delivery is delayed. Hidden dialogs can still measure later.
    w = host.clientWidth
    h = host.clientHeight
    setNarrow(fullScreen && w < 830)
    panels.forEach((el) => heights.set(el, el.offsetHeight))
    draw(performance.now())
    resize.observe(host)
    panels.forEach((el) => resize.observe(el))
    const events = new AbortController()
    const { signal } = events
    const select = (next: number) => {
      const index = mod(next, count)
      snap = true
      current.current.onValueChange(index)
      request()
    }
    const stop = (event: PointerEvent) => {
      if (!drag || drag.pointer !== event.pointerId) return
      const { index, speed, stamp, distance, origin } = drag
      drag = null
      delete host.dataset.drag
      if (event.type !== 'pointerup') {
        // A vertical scroll can cancel an embedded swipe. Keep the current panel.
        snap = true
        request()
      } else if (distance < 5 && index !== -1) select(index)
      else {
        // Help short flicks clear the midpoint without overshooting a full swipe.
        const travel = Math.abs(goal - origin)
        const flick = travel > 0.1 && travel < 0.5 && performance.now() - stamp < 110
        select(Math.round(goal + (flick ? clamp(speed * 110, -0.46, 0.46) : 0)))
      }
    }
    host.addEventListener(
      'pointerdown',
      (e) => {
        if (
          count < 2 ||
          !e.isPrimary ||
          e.button !== 0 ||
          drag ||
          (e.target as Element).closest('.fm-orbit') !== host ||
          (e.target as Element).closest(interactive)
        )
          return
        const panel = (e.target as Element).closest<HTMLElement>('.fm-orbit-object')
        host.setPointerCapture(e.pointerId)
        drag = {
          pointer: e.pointerId,
          start: e.clientX,
          startY: e.clientY,
          tilt: 0,
          origin: azimuth,
          stride: clamp(host.getBoundingClientRect().width * 0.34, fullScreen ? 175 : 92, 530),
          last: e.clientX,
          stamp: performance.now(),
          speed: 0,
          distance: 0,
          index: panels.indexOf(panel!),
        }
        host.dataset.drag = 'true'
      },
      { signal },
    )
    host.addEventListener(
      'pointermove',
      (e) => {
        if (drag && e.pointerId === drag.pointer) {
          const { stride } = drag
          const now = performance.now()
          const span = drag.start - e.clientX
          drag.distance = Math.max(drag.distance, Math.hypot(span, e.clientY - drag.startY))
          drag.tilt = clamp(((e.clientY - drag.startY) * 3) / h, -1, 1)
          drag.speed = (drag.last - e.clientX) / Math.max(now - drag.stamp, 5) / stride
          drag.last = e.clientX
          drag.stamp = now
          goal = drag.origin + span / stride
          if (count === 2) goal = clamp(goal, 0, 1)
        } else if (
          e.pointerType !== 'touch' &&
          !e.buttons &&
          (e.target as Element).closest('.fm-orbit') === host &&
          !(e.target as Element).closest(interactive)
        ) {
          const b = host.getBoundingClientRect()
          x = ((e.clientX - b.left) * 2) / b.width - 1
          y = ((e.clientY - b.top) * 2) / b.height - 1
        }
        request()
      },
      { signal },
    )
    host.addEventListener(
      'pointerleave',
      () => {
        x = y = 0
        request()
      },
      { signal },
    )
    host.addEventListener('pointerup', stop, { signal })
    host.addEventListener('lostpointercapture', stop, { signal })
    host.addEventListener('pointercancel', stop, { signal })
    let wheelTime = 0
    host.addEventListener(
      'wheel',
      (e) => {
        if (
          (e.target as Element).closest('.fm-orbit') !== host ||
          (!fullScreen && Math.abs(e.deltaY) >= Math.abs(e.deltaX))
        )
          return
        if (e.ctrlKey || e.metaKey || (e.target as Element).closest(interactive + ', [data-scroll]')) return
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
        const now = performance.now()
        if (Math.abs(delta) > 4 && now - wheelTime > 340) select(current.current.value + Math.sign(delta))
        if (Math.abs(delta) > 4) wheelTime = now
      },
      { passive: true, signal },
    )
    const keys = (event: KeyboardEvent) => {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.defaultPrevented ||
        document.querySelector(':popover-open')
      )
        return
      const target = event.target as HTMLElement
      if (
        target === document.body
          ? !fullScreen || document.querySelector('dialog[open]')
          : target.closest('.fm-orbit') !== host
      )
        return
      if (
        target.closest(
          'input,textarea,select,[role=slider],[role=tab],[role=radio],[role=combobox],[role=menu],[role=spinbutton],[contenteditable=true],.fm-control,[data-slot=slider],[data-orbit-still]',
        )
      )
        return
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        select(current.current.value + (event.key === 'ArrowRight' ? 1 : -1))
      }
    }
    document.addEventListener('keydown', keys, { signal })
    media.addEventListener('change', request, { signal })
    document.addEventListener('visibilitychange', request, { signal })
    wake.current = request
    return () => {
      cancelAnimationFrame(id)
      events.abort()
      resize.disconnect()
      if (view) view.current = { orbit: 0, x: 0, y: 0 }
    }
  }, [count, view, fullScreen, items.map((item) => item.label).join('\n')])

  if (!count) return null
  return (
    <div
      ref={root}
      className={'fm-orbit ' + className}
      aria-label={label}
      role="region"
      aria-roledescription="carousel"
      tabIndex={!fullScreen && count > 1 ? 0 : undefined}
      data-embedded={!fullScreen}
      data-fm-motion={motion ? 'on' : 'off'}
      style={{ height, '--fm-depth': clamp(depth, 0, 1) } as CSSProperties}
    >
      <div aria-hidden="true" className="fm-orbit-floor">
        <svg viewBox="0 0 1000 1000" fill="none">
          <circle cx="500" cy="500" r="507" stroke="#fff5" strokeWidth="4" strokeDasharray="0.65 8.2" />
          <circle
            cx="500" cy="500" r="480" stroke="var(--fm-accent)" strokeWidth="1.35"
            opacity="0.65" pathLength="100" strokeDasharray="3 17" strokeDashoffset="-3.5"
          />
        </svg>
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="fm-orbit-view">
        {items.map(({ label, content, width = 360 }, i) => {
          const active = value === i
          const hidden = Math.abs(centered(i - value, count)) > (narrow ? 0 : 1)
          return (
            <section
              key={label}
              data-width={width}
              className="fm-orbit-object"
              style={{ width: 'calc(' + width + 'px * var(--orbit-density, 1))' }}
              aria-label={label}
              aria-hidden={hidden || undefined}
              data-agent-hidden={hidden ? '' : undefined}
              inert={hidden}
              data-front={active}
            >
              <div className="fm-orbit-hull" aria-hidden="true">
                {Array.from({ length: 4 }, (_, j) => (
                  <i
                    key={j}
                    style={{
                      transform:
                        'translateZ(calc(' + (-6 * j - 3) + 'px * var(--orbit-density,1) * var(--fm-depth)))',
                    }}
                  />
                ))}
              </div>
              <div className="fm-orbit-face">{content}</div>
            </section>
          )
        })}
      </div>
      {count > 1 && (
        <div className="fm-orbit-controls">
          <span className="fm-orbit-instruction">
            <MoveHorizontal size={17} /> Drag to orbit
          </span>
          <div className="fm-orbit-pager">
            <Button
              variant="secondary"
              label={fullScreen ? 'Previous panel' : 'Previous ' + label}
              onClick={() => onValueChange(mod(value - 1, count))}
            >
              <ChevronLeft size={19} />
            </Button>
            <div className="fm-orbit-switch fm-panel">
              {count > 6 || items.some((item) => !item.icon) ? (
                <>
                  <NativeSelect
                    label={'Focus ' + label}
                    options={items.map((item) => item.label)}
                    value={items[value]?.label}
                    onValueChange={(choice) =>
                      onValueChange(items.findIndex((item) => item.label === choice))
                    }
                  />
                  <small>
                    {value + 1} / {count}
                  </small>
                </>
              ) : (
                items.map(({ label, icon }, i) => (
                  <Button
                    variant="ghost"
                    key={label}
                    aria-pressed={value === i}
                    title={label}
                    label={'Focus ' + label}
                    onClick={() => onValueChange(i)}
                  >
                    {icon}
                    <span aria-hidden>{label}</span>
                  </Button>
                ))
              )}
            </div>
            <Button
              variant="secondary"
              label={fullScreen ? 'Next panel' : 'Next ' + label}
              onClick={() => onValueChange(mod(value + 1, count))}
            >
              <ChevronRight size={19} />
            </Button>
          </div>
          <span className="fm-current-panel" aria-live="polite">
            {items[value]?.label}
          </span>
        </div>
      )}
    </div>
  )
}
