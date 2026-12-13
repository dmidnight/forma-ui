import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  DoubleSide,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Points,
  RedFormat,
  RepeatWrapping,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three'
import * as shaders from './_cosmos-shader'

type Frame = {
  width: number
  height: number
  time: number
  orbit: number
  x: number
  y: number
  accent: string
  depth: number
  away: number
}

const tau = Math.PI * 2

function randomSequence() {
  let seed = 619
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function placement({ width, height, orbit, x, y, depth, away }: Frame) {
  const phase = ((orbit % 5) * tau) / 5
  const dx = Math.sin(phase) * 0.051 + x * depth * 0.016
  const dy = Math.cos(phase) * 0.024 - 0.024 + y * depth * 0.015
  return {
    dx,
    dy,
    cx: width * (0.5 - away * 0.705 + dx * 0.58),
    cy: height * (0.36 + away * 0.14 + dy * 0.74),
    radius: Math.min(height * 0.25, width * 0.3) * (1 + away * 1.81),
    roll: 0.266 + Math.sin(phase) * 0.06 + x * depth * 0.014 - away * 0.54,
    tilt: -0.179 + Math.sin(phase * 2) * 0.029 + y * depth * 0.016,
    spin: phase,
  }
}

function gpu(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({ canvas, context })
  canvas.dataset.renderer = 'webgl2'
  const random = randomSequence()
  const grain = new DataTexture(
    Uint8Array.from({ length: 256 * 256 }, () => random() * 256),
    256,
    256,
    RedFormat,
  )
  grain.wrapS = grain.wrapT = RepeatWrapping
  grain.minFilter = grain.magFilter = LinearFilter
  grain.needsUpdate = true
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 24)
  camera.position.z = 9
  const scene = new Scene()
  const quad = new PlaneGeometry(2, 2)
  const mobile = window.innerWidth < 760
  const small = mobile || navigator.hardwareConcurrency < 6
  const debug = context.getExtension('WEBGL_debug_renderer_info')
  const software =
    !!debug && /swiftshader|llvmpipe/i.test(context.getParameter(debug.UNMASKED_RENDERER_WEBGL))
  const size = small || software ? 1024 : 2048
  const weather = new WebGLRenderTarget(size, size / 2, {
    depthBuffer: false,
    generateMipmaps: true,
    minFilter: LinearMipmapLinearFilter,
    wrapS: RepeatWrapping,
  })
  const sky = new WebGLRenderTarget(size / 2, size / 4, { depthBuffer: false })
  let bakeNeeded = true
  const restore = () => {
    bakeNeeded = true
    if (last) render(last)
  }

  function bake(target: WebGLRenderTarget, fragmentShader: string) {
    const material = new ShaderMaterial({
      uniforms: { grain: { value: grain } },
      vertexShader: shaders.screen,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
    })
    const mesh = new Mesh(quad, material)
    mesh.frustumCulled = false
    renderer.setRenderTarget(target)
    renderer.render(mesh, camera)
    renderer.setRenderTarget(null)
    material.dispose()
  }

  const uniforms = {
    grain: { value: grain },
    mist: { value: sky.texture },
    bands: { value: weather.texture },
    tint: { value: new Color() },
    radius: { value: 1 },
    center: { value: new Vector2() },
    resolution: { value: new Vector2() },
    offset: { value: new Vector2() },
    dpi: { value: 1 },
    time: { value: 0 },
    away: { value: 0 },
  }
  const background = new Mesh(
    quad,
    new ShaderMaterial({
      uniforms,
      vertexShader: shaders.screen,
      fragmentShader: shaders.backdrop,
      depthTest: false,
      depthWrite: false,
    }),
  )
  background.frustumCulled = false
  background.renderOrder = -1

  const starfield = new BufferGeometry()
  const coords = new Float32Array(5100 * 3)
  for (let i = 0; i < coords.length; i += 3) {
    coords[i] = random()
    coords[i + 1] = random()
    coords[i + 2] = random() ** 2
  }
  starfield.setAttribute('position', new BufferAttribute(coords, 3))
  const stars = new Points(
    starfield,
    new ShaderMaterial({
      uniforms,
      vertexShader: shaders.starsVertex,
      fragmentShader: shaders.stars,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  )
  stars.frustumCulled = false
  stars.renderOrder = 1

  const system = new Group()
  const globe = new Mesh(
    new SphereGeometry(1, 144, 96),
    new ShaderMaterial({
      vertexShader: shaders.bodyVertex,
      fragmentShader: shaders.giant,
      uniforms,
    }),
  )
  const disk = new Mesh(
    new RingGeometry(1.12, 3.03, 384),
    new ShaderMaterial({
      vertexShader: shaders.bodyVertex,
      fragmentShader: shaders.rings,
      uniforms,
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
    }),
  )
  disk.material.forceSinglePass = true
  disk.rotation.x = -Math.PI / 2
  disk.renderOrder = 2
  system.add(globe, disk)
  scene.add(background, stars, system)

  let last: Frame | undefined
  function render(frame: Frame) {
    const { width, height, time, orbit, x, y, accent, depth, away } = frame
    if (width <= 0 || height <= 0 || context.isContextLost()) return
    if (
      !bakeNeeded &&
      last &&
      last.width === width &&
      last.height === height &&
      last.accent === accent &&
      last.orbit === orbit &&
      last.away === away &&
      last.depth === depth &&
      Math.abs(last.x - x) + Math.abs(last.y - y) < 0.001 &&
      // Only the slow planetary drift and starlight change at rest. Camera
      // motion and theme changes still render on the next scheduled frame.
      Math.abs(time - last.time) < 1 / 10
    )
      return
    last = { ...frame }
    if (bakeNeeded) {
      bake(weather, shaders.weather)
      bake(sky, shaders.dust)
      bakeNeeded = false
    }
    const budget = software ? 1_300_000 : small ? 1_800_000 : 3_600_000
    const dpi = Math.min(window.devicePixelRatio, software ? 1 : 1.7, Math.sqrt(budget / (width * height)))
    const w = Math.round(width * dpi),
      h = Math.round(height * dpi)
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false)

    const { cx, cy, radius, dx, dy, tilt, roll, spin } = placement(frame)
    uniforms.resolution.value.set(w, h)
    uniforms.center.value.set((w * cx) / width, h * (1 - cy / height))
    uniforms.radius.value = radius * dpi
    uniforms.tint.value.set(accent).convertLinearToSRGB()
    uniforms.offset.value.set(-dx * 0.54 + away * 0.04, dy * 0.42)
    uniforms.dpi.value = dpi
    uniforms.time.value = time
    uniforms.away.value = away
    camera.right = width / (2 * radius)
    camera.left = -camera.right
    camera.top = height / (2 * radius)
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
    starfield.setDrawRange(0, Math.min(coords.length / 3, Math.ceil((width * height) / 430)))
    system.position.set((cx - width / 2) / radius, (height / 2 - cy) / radius, 0)
    system.rotation.set(tilt, 0, roll, 'ZXY')
    globe.rotation.y = time * 0.018 + spin
    renderer.render(scene, camera)
  }
  function releaseResources() {
    for (const mesh of [background, stars, globe, disk]) {
      mesh.material.dispose()
      mesh.geometry.dispose()
    }
    weather.dispose()
    sky.dispose()
    grain.dispose()
  }
  // Drop each resource's old GL handles before Three rebuilds the context.
  canvas.addEventListener('webglcontextlost', releaseResources)
  canvas.addEventListener('webglcontextrestored', restore)
  function dispose() {
    canvas.removeEventListener('webglcontextlost', releaseResources)
    canvas.removeEventListener('webglcontextrestored', restore)
    releaseResources()
    renderer.dispose()
  }
  return { render, dispose }
}

// On systems without WebGL, paint the same projected ring plane and a shaded,
// banded disc once per palette. Animate only their placement.
function fallback(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d')
  canvas.dataset.renderer = 'canvas'
  const sprite = document.createElement('canvas')
  sprite.width = 1710
  sprite.height = 904
  let palette = ''
  let last: Frame | undefined
  const random = randomSequence()
  const stars = Array.from({ length: 3100 }, () => [random(), random(), random() ** 2])
  function bake(accent: string) {
    const g = sprite.getContext('2d')!
    const r = 270
    const rnd = randomSequence()
    g.setTransform(1, 0, 0, 1, sprite.width / 2, sprite.height / 2)
    g.clearRect(-855, -452, 1710, 904)
    const halo = g.createRadialGradient(-88, -52, 160, -88, -52, 398)
    halo.addColorStop(0, accent + 'b0')
    halo.addColorStop(0.42, accent + '30')
    halo.addColorStop(1, accent + '00')
    g.fillStyle = halo
    g.fillRect(-855, -452, 1710, 904)
    function rings(near: boolean) {
      for (let i = 0; i < 520; i++) {
        const d = 1.28 + i / 300
        if ((d > 2.08 && d < 2.14) || (d > 2.45 && d < 2.51)) continue
        g.beginPath()
        g.ellipse(0, 0, r * d, r * d * 0.18, 0, near ? Math.PI : 0, near ? tau : Math.PI)
        g.strokeStyle = rnd() < 0.39 ? '#fff1dc' : accent
        g.globalAlpha = (0.04 + 0.5 * rnd()) * (d > 2.5 ? 0.24 : d > 2.08 ? 0.58 : 1)
        g.stroke()
      }
      g.globalAlpha = 1
    }
    rings(false)
    g.save()
    g.beginPath()
    g.arc(0, 0, r, 0, tau)
    g.clip()
    g.fillStyle = accent
    g.fillRect(-r, -r, 2 * r, 2 * r)
    for (let y = -r - 65; y <= r; y++) {
      g.strokeStyle = rnd() < 0.5 ? '#30121a' : '#fff0d7'
      g.lineWidth = rnd() * 3
      g.globalAlpha = rnd() * 0.39
      g.beginPath()
      for (let x = -r; x <= r; x += 5) {
        const z = Math.sqrt(Math.max(0, r * r - x * x - y * y))
        g.lineTo(x, y + 0.18 * z + Math.sin(y * 0.23 + x * 0.035) * 1.9 + rnd() * 1.4)
      }
      g.stroke()
    }
    g.globalAlpha = 1
    const light = g.createRadialGradient(-199, -185, 0, -199, -185, 480)
    light.addColorStop(0, '#fff6d6')
    light.addColorStop(0.2, accent + '55')
    light.addColorStop(0.6, '#160f1670')
    light.addColorStop(0.84, '#090913f9')
    light.addColorStop(1, '#090911')
    g.fillStyle = light
    g.fillRect(-r, -r, 2 * r, 2 * r)
    g.restore()
    rings(true)
  }
  return {
    render(frame: Frame) {
      if (!c || frame.width <= 0 || frame.height <= 0) return
      const { width, height, accent, away, orbit, x, y, depth } = frame
      if (
        last &&
        last.width === width &&
        last.height === height &&
        last.accent === accent &&
        last.away === away &&
        last.depth === depth &&
        last.orbit === orbit &&
        Math.abs(last.x - x) + Math.abs(last.y - y) < 0.001
      )
        return
      last = { ...frame }
      const { cx, cy, radius, dx, dy, roll } = placement(frame)
      if (palette !== accent) {
        bake('#' + new Color(accent).getHexString())
        palette = accent
      }
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      c.fillStyle = '#080b12'
      c.fillRect(0, 0, width, height)
      c.save()
      c.translate(cx, cy)
      c.rotate(-0.34)
      c.scale(width, height * 0.22)
      const dust = c.createRadialGradient(0, 0, 0, 0, 0, 1)
      dust.addColorStop(0, '#40548099')
      dust.addColorStop(0.55, '#33477144')
      dust.addColorStop(1, '#080b1200')
      c.fillStyle = dust
      c.fillRect(-1, -1, 2, 2)
      c.restore()
      c.fillStyle = '#dae5ff'
      const count = Math.min(stars.length, Math.ceil((width * height) / 485))
      for (let i = 0; i < count; i++) {
        const [x, y, z] = stars[i]
        c.globalAlpha = 0.2 + z * 0.64
        c.fillRect(((x - dx * z + 1) % 1) * width, ((y - dy * z + 1) % 1) * height, 0.8 + z, 0.8 + z)
      }
      c.save()
      c.globalAlpha = 1 - away * 0.81
      c.translate(cx, cy)
      c.rotate(-roll)
      c.scale(radius / 270, radius / 270)
      c.drawImage(sprite, -855, -452)
      c.restore()
      c.globalAlpha = 1
    },
    dispose() {
      sprite.width = sprite.height = 0
    },
  }
}

export function createCosmos(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' })
  return gl ? gpu(canvas, gl) : fallback(canvas)
}
