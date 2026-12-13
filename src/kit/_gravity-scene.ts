import { MathUtils, Matrix4, Object3D, Vector3 } from 'three'
import { normalizeWeights, type GravityWeights } from './_gravity'

// Project the interactive DOM in the same coordinate system as the field.
// The two outlying pairs leave room to grab the central object on a phone.
const seats = [
  [0.5, 0.5, 0],
  [0.2, 0.15, -0.09],
  [0.8, 0.15, 0.1],
  [0.117, 0.64, 0.12],
  [0.883, 0.64, -0.06],
]
const clamp = (x: number) => MathUtils.clamp(x, -1, 1)

class Body extends Object3D {
  velocity = new Vector3()

  // Damped spring in world space. Integrate in small steps so momentum is
  // continuous across rapid changes of direction and slow display frames.
  approach(point: Vector3, dt: number) {
    const steps = Math.ceil(dt / 8)
    const seconds = dt / steps / 1000
    for (let i = 0; i < steps; i++) {
      this.velocity.addScaledVector(point, 210 * seconds)
      this.velocity.addScaledVector(this.position, -210 * seconds)
      this.velocity.multiplyScalar(Math.exp(-20 * seconds))
      this.position.addScaledVector(this.velocity, seconds)
    }
  }
}

export function mountGravity(root: HTMLElement) {
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const models = new Map<HTMLElement, Body>()
  const target = new Object3D()
  const point = new Vector3()
  const projection = new Matrix4()
  let id = 0,
    last = 0,
    width = 0,
    height = 0
  let motion = true,
    depth = 1,
    x = 0,
    y = 0
  let pullX = 0,
    pullY = 0
  let drag: { id: number; x: number; y: number } | null = null
  let items: { node: HTMLElement; slot: number; affinity: number }[] = []

  function request() {
    if (!id && !document.hidden && width && height) id = requestAnimationFrame(draw)
  }

  function draw(now: number) {
    id = 0
    const moving = motion && !media.matches && !root.closest('[data-fm-motion="off"]')
    const dt = Math.min(48, Math.max(now - last, 1))
    last = now
    const lens = Math.max(width * 1.2, 420)
    projection.elements[11] = -1 / lens
    let settling = false
    for (const { node, slot, affinity } of items) {
      const [u, v, roll] = seats[slot]
      const central = slot === 0
      const size = central ? 1 : 0.31 + affinity * 0.115
      const z = central ? 0 : -lens * depth * (1 - affinity * 0.64)
      // Offset the model in world space so the projected target stays under
      // the pointer at every aspect ratio and depth setting.
      const distance = 1 - z / lens
      const drift = moving && !drag ? (central ? 0.009 : -0.008) * depth : 0
      const tilt = central && drag ? 0.78 : moving ? (central ? 0.13 : -0.075) : 0
      const pull = moving ? depth * (central ? 0.012 : (1 - affinity) * 0.052) : 0
      point.set(
        (u - 0.5 + drift * x + pull * pullX * (slot > 2 ? 0.25 : 1)) * width * distance,
        (v - 0.5 + drift * y + pull * pullY) * height * distance,
        z,
      )
      target.rotation.set(
        -y * depth * tilt,
        x * depth * tilt,
        (roll + x * tilt * 0.16 + pull * pullX * 2) * depth,
        'YXZ',
      )
      const scale = size * distance
      let model = models.get(node)
      const snap = !model || !moving
      if (!model) {
        model = new Body()
        models.set(node, model)
      }
      const blend = 1 - Math.exp(-dt / (drag ? 55 : 125))
      if (!snap) model.approach(point, dt)
      model.quaternion.slerp(target.quaternion, blend)
      model.scale.setScalar(MathUtils.lerp(model.scale.x, scale, blend))
      if (
        snap ||
        (model.position.distanceToSquared(point) < 0.03 &&
          model.velocity.lengthSq() < 10 &&
          model.quaternion.angleTo(target.quaternion) < 0.001 &&
          Math.abs(model.scale.x - scale) < 0.001)
      ) {
        model.position.copy(point)
        model.velocity.set(0, 0, 0)
        model.quaternion.copy(target.quaternion)
        model.scale.setScalar(scale)
      } else settling = true
      model.updateMatrix()
      // Normalize w at the button's center. WebKit can otherwise drop the
      // perspective when compositing and paint satellites outside the field.
      model.matrix.premultiply(projection)
      model.matrix.multiplyScalar(1 / model.matrix.elements[15])
      node.style.transform = 'translate(-50%, -50%) matrix3d(' + model.matrix.elements.join(',') + ')'
      node.style.zIndex = String(Math.round((1000 * model.scale.x) / (1 - model.position.z / lens)))
    }
    if (settling) request()
  }

  function update(animate: boolean, amount: number, weights: GravityWeights) {
    motion = animate
    depth = MathUtils.clamp(amount, 0, 1)
    pullX = weights[2] - weights[1]
    pullY = 0.5 - weights[0]
    items = Array.from(root.querySelectorAll<HTMLElement>(':scope > .fm-gravity-item'), (node) => {
      const [a, b, c] = node.dataset.weights!.split(',').map(Number)
      const normalized = normalizeWeights([a, b, c])
      const delta = normalized.reduce((sum, n, i) => sum + (n - weights[i]) ** 2, 0)
      return { node, slot: Number(node.dataset.slotIndex), affinity: 1 - Math.sqrt(delta / 2) }
    })
    for (const node of models.keys()) if (!root.contains(node)) models.delete(node)
    if (!models.size && width && height) draw(performance.now())
    else request()
  }

  const events = new AbortController()
  const { signal } = events
  root.addEventListener(
    'pointerdown',
    (e) => {
      const item = (e.target as Element).closest('.fm-gravity-item[aria-pressed=true]')
      if (e.button || !e.isPrimary || !item) return
      item.setPointerCapture(e.pointerId)
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
      x = y = 0
      request()
    },
    { signal },
  )
  root.addEventListener(
    'pointermove',
    (e) => {
      if (drag) {
        if (e.pointerId !== drag.id) return
        x = clamp((e.clientX - drag.x) / (width * 0.24))
        y = clamp((e.clientY - drag.y) / (height * 0.28))
      } else {
        if (e.pointerType === 'touch' || e.buttons || !motion || media.matches) return
        const r = root.getBoundingClientRect()
        x = clamp((2 * (e.clientX - r.left)) / r.width - 1)
        y = clamp((2 * (e.clientY - r.top)) / r.height - 1)
      }
      request()
    },
    { signal },
  )
  const release = (e: PointerEvent) => {
    if (drag && drag.id !== e.pointerId) return
    drag = null
    x = y = 0
    request()
  }
  root.addEventListener(
    'pointerleave',
    (event) => {
      if (!drag) release(event)
    },
    { signal },
  )
  root.addEventListener('pointerup', release, { signal })
  root.addEventListener('pointercancel', release, { signal })
  root.addEventListener('lostpointercapture', release, { signal })
  media.addEventListener('change', request, { signal })
  document.addEventListener('visibilitychange', request, { signal })
  const resize = new ResizeObserver(([entry]) => {
    width = entry.contentRect.width
    height = entry.contentRect.height
    models.clear()
    request()
  })
  width = root.clientWidth
  height = root.clientHeight
  resize.observe(root)
  return {
    update,
    dispose() {
      resize.disconnect()
      events.abort()
      cancelAnimationFrame(id)
    },
  }
}
