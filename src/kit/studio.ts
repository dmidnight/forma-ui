import {
  BufferGeometry,
  CanvasTexture,
  Color,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from 'three'

export type Paint = CanvasRenderingContext2D
export type Frame = { value: number; target: number; press: number; hover: number; time: number }
export type Model = {
  width: number
  height: number
  tilt: number
  animate?: boolean
  build(root: Group, accent: string, labels: readonly string[]): (frame: Frame) => void
}

export function group(parent: Group, z = 0, x = 0, y = 0) {
  const child = new Group()
  child.position.set(x, y, z)
  parent.add(child)
  return child
}

export const tau = Math.PI * 2

export function tint(color: string, amount: number) {
  const a = new Color(color)
  a.convertLinearToSRGB().lerp(new Color(amount < 0 ? 0 : 0xffffff), Math.abs(amount))
  return '#' + a.convertSRGBToLinear().getHexString()
}

export function rect(c: Paint, w: number, h: number, r: number, x = 0, y = 0) {
  c.beginPath()
  c.roundRect(x - w / 2, y - h / 2, w, h, Math.min(w / 2, h / 2, r))
}

export function gradient(c: Paint, h: number, colors: string[], slant = 0) {
  const g = c.createLinearGradient(-slant, -h / 2, slant, h / 2)
  colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s))
  return g
}

// Decals are generated once at display-independent resolution in the model's XY plane.
export function decal(parent: Group, w: number, h: number, z: number, draw?: (c: Paint) => void) {
  const image = document.createElement('canvas')
  image.width = Math.ceil(w * 3)
  image.height = Math.ceil(h * 3)
  const c = image.getContext('2d')!
  c.translate(image.width / 2, image.height / 2)
  c.scale(image.width / w, image.height / h)
  const texture = new CanvasTexture(image)
  texture.colorSpace = SRGBColorSpace
  const material = new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false })
  const mesh = new Mesh(new PlaneGeometry(w, h), material)
  mesh.position.z = z
  parent.add(mesh)
  function paint(painter: (c: Paint) => void) {
    c.save()
    c.clearRect(-w / 2, -h / 2, w, h)
    painter(c)
    c.restore()
    texture.needsUpdate = true
  }
  if (draw) paint(draw)
  return { mesh, paint }
}

export function shadow(
  parent: Group,
  w: number,
  h: number,
  radius: number,
  z: number,
  blur = 15,
  dy = 12,
  color = '#000000cc',
) {
  const pad = blur * 4 + Math.abs(dy) * 2
  return decal(parent, w + pad, h + pad, z, (c) => {
    c.fillStyle = color
    c.shadowColor = color
    c.shadowBlur = blur * 3
    c.shadowOffsetY = dy * 3
    rect(c, w, h, radius)
    c.fill()
  }).mesh
}

type Finish = 'graphite' | 'steel' | 'rubber' | 'aluminum' | 'ink' | 'color'
const tones = {
  graphite: ['#4b4d52', '#292a2e', '#1c1e21'],
  steel: ['#9b9da1', '#575a60', '#303237'],
  rubber: ['#232427', '#131417', '#090a0c'],
  aluminum: ['#fafafa', '#d1d2d5', '#a9acb0'],
  ink: ['#050609', '#0c0c0e', '#18191c'],
}

export function face(c: Paint, w: number, h: number, radius: number, shades: string[], noise = 0.035) {
  c.save()
  rect(c, w, h, radius)
  c.clip()
  c.fillStyle = gradient(c, h, shades, w * 0.08)
  c.fillRect(-w / 2, -h / 2, w, h)
  // A deterministic fine grain avoids a perfectly smooth, plastic-looking surface.
  let seed = 17
  c.globalAlpha = noise
  for (let i = 0; i < w * h * 1.2; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    c.fillStyle = seed & 256 ? '#fff' : '#000'
    c.fillRect((seed / 4294967296 - 0.5) * w, ((seed & 65535) / 65536 - 0.5) * h, 0.52, 0.52)
  }
  c.restore()
}

export function machined(c: Paint, radius: number, light = false) {
  const colors = light
    ? ['#949699', '#eef0f2', '#c1c3c7', '#f8f8f8', '#b9bbbe', '#f0f2f4', '#949699']
    : ['#1a1b1e', '#35373b', '#25262a', '#414349', '#202125', '#3a3b3e', '#1a1b1e']
  const g = c.createConicGradient(0.08, 0, 0)
  colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s))
  rect(c, radius * 2, radius * 2, radius)
  c.fillStyle = g
  c.fill()
  for (let r = 0.8; r < radius; r += 0.58) {
    c.beginPath()
    c.arc(0, 0, r, 0, tau)
    c.strokeStyle = r % 1 > 0.45 ? '#ffffff18' : '#00000029'
    c.lineWidth = 0.28
    c.stroke()
  }
  const shade = c.createLinearGradient(0, -radius, 0, radius)
  shade.addColorStop(0, '#ffffff29')
  shade.addColorStop(0.5, '#ffffff00')
  shade.addColorStop(1, '#00000021')
  rect(c, radius * 2, radius * 2, radius)
  c.fillStyle = shade
  c.fill()
}

type Shell = {
  w: number
  h?: number
  r?: number
  z: number
  depth: number
  bevel?: number
  finish?: Finish
  color?: string
  grooves?: number
  taper?: number
  surface?: (c: Paint, w: number, h: number, r: number) => void
}

// Sweep a six-level bevel around a rounded outline. The facets carry baked
// studio highlights, including alternating normals along the knurled edge.
export function shell(parent: Group, options: Shell) {
  const {
    w,
    h = w,
    r = Math.min(w, h) / 2,
    z,
    depth,
    finish = 'graphite',
    color = '#ff6627',
    grooves = 0,
    taper = 0,
    surface,
  } = options
  const b = Math.min(options.bevel ?? 2, depth * 0.48, r * 0.95)
  const shades = finish === 'color' ? [tint(color, 0.26), color, tint(color, -0.13)] : tones[finish]
  const metal = finish === 'steel' || finish === 'aluminum'
  const dark = finish === 'ink' || finish === 'rubber'
  const base = new Color(finish === 'color' ? color : shades[1]).convertLinearToSRGB()
  const pos: number[] = [],
    col: number[] = [],
    indices: number[] = []
  const n = 4 * (grooves || 36)
  const outline = [
    [0, b * 0.75, 0.22],
    [b * 0.5, 0, 0.36],
    [depth - b, taper, 0.62],
    [depth - b * 0.43, taper + b * 0.12, 0.82],
    [depth - b * 0.12, taper + b * 0.47, 1],
    [depth, taper + b, 0.95],
  ]
  for (const [k, [dz, inset, light]] of outline.entries()) {
    for (let i = 0; i < n; i++) {
      const side = Math.floor(i / (n / 4))
      const angle = (((i % (n / 4)) / (n / 4 - 1)) * Math.PI) / 2 + (side * Math.PI) / 2
      const groove = grooves && k < 4 ? [0, 0.6, 0.85, 0.12][i % 4] : 0
      const rad = r - inset - groove
      const x = Math.cos(angle),
        y = Math.sin(angle)
      pos.push(
        (side === 1 || side === 2 ? -1 : 1) * (w / 2 - r) + rad * x,
        (side >= 2 ? -1 : 1) * (h / 2 - r) + rad * y,
        z + dz,
      )
      const up = 0.5 + 0.5 * (y * 0.88 - x * 0.47)
      const shine = Math.pow(Math.abs(y * 0.68 - x * 0.73), 12)
      const rim = k === 4 ? 0.07 + up * 0.28 + 0.2 * shine : k === 3 ? up * 0.09 : k === 5 ? up * 0.08 : 0
      const reflection = (metal ? 0.35 : 0.15) * (shine + 0.3 * Math.pow(Math.sin(angle * 4), 4))
      const luma = (light + 0.26 * (up - 0.5)) * (grooves && k < 4 ? [0.6, 0.24, 0.65, 1.14][i % 4] : 1)
      const specular = (rim + reflection * (k < 5 ? 0.85 : 0.35)) * (dark ? 0.45 : 1) * (1 - groove * 0.9)
      const output = new Color().copy(base).multiplyScalar(luma).addScalar(specular).convertSRGBToLinear()
      col.push(output.r, output.g, output.b)
      if (k > 0) {
        const a = (k - 1) * n + i,
          next = (k - 1) * n + ((i + 1) % n)
        indices.push(a, next, a + n, a + n, next, next + n)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(pos, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(col, 3))
  geometry.setIndex(indices)
  const edge = new Mesh(geometry, new MeshBasicMaterial({ vertexColors: true }))
  parent.add(edge)
  const inset = b + taper - 0.25
  const fw = w - 2 * inset,
    fh = h - 2 * inset,
    fr = r - inset
  const top = decal(parent, fw + 1, fh + 1, z + depth + 0.03, (c) => {
    if (surface) surface(c, fw, fh, fr)
    else face(c, fw, fh, fr, shades)
  })
  top.mesh.userData.solid = { w, h, r, depth, fill: tint(shades[1], -0.42) }
  return top
}
