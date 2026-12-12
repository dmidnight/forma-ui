'use client'

import { useEffect, useId, useRef } from 'react'
import {
  ExtrudeGeometry,
  LatheGeometry,
  Mesh,
  Path,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  Shape,
  ShapeGeometry,
  Vector2,
  WebGLRenderer,
} from 'three'

// One die for the raised metal and the vector fallback. Local +Z faces the viewer.
function makeDie() {
  const die = new Shape()
  die.moveTo(-39, 42)
  die.lineTo(-17, 42).lineTo(-17, 57).lineTo(-7, 57).lineTo(-7, 42)
  die.lineTo(2, 42).lineTo(2, 57).lineTo(12, 57).lineTo(12, 41)
  die.bezierCurveTo(40, 39, 44, 12, 25, 4)
  die.bezierCurveTo(51, -2, 43, -39, 12, -41)
  die.lineTo(12, -57).lineTo(2, -57).lineTo(2, -42).lineTo(-7, -42)
  die.lineTo(-7, -57).lineTo(-17, -57).lineTo(-17, -42)
  die.lineTo(-40, -42).lineTo(-38, -31).lineTo(-31, -31)
  die.quadraticCurveTo(-26, -31, -26, -25).lineTo(-26, 25)
  die.quadraticCurveTo(-26, 31, -32, 31).lineTo(-39, 31).closePath()
  for (const [top, bottom, width] of [
    [31, 7, 26],
    [-4, -31, 31],
  ]) {
    const hole = new Path()
    hole.moveTo(-7, top)
    hole.lineTo(-7, bottom).bezierCurveTo(width, bottom - 2, width, top + 2, -7, top)
    die.holes.push(hole)
  }
  return die
}

const die = makeDie()
const outline = [die, ...die.holes]
  .map(
    (path) =>
      'M' +
      path
        .getPoints(12)
        .map((p) => p.x.toFixed(2) + ',' + (-p.y).toFixed(2))
        .join(' ') +
      'Z',
  )
  .join('')

// A warm studio with broad softboxes and thin reflected strip lights.
const vertexShader = `
  varying vec3 local, view, normalV;
  void main() {
    local = position;
    normalV = normalMatrix * normal;
    vec4 p = modelViewMatrix * vec4(position,1.);
    view = -p.xyz;
    gl_Position = projectionMatrix * p;
  }`
const fragmentShader = `
  varying vec3 local, view, normalV;
  uniform float part;
  float light(float v, float w) { return exp(-v*v/(w*w)); }
  vec3 gold(float x) {
    vec3 col = mix(vec3(.22,.056,.007),vec3(.75,.325,.036),smoothstep(.0,.39,x));
    col = mix(col,vec3(1.,.705,.17),smoothstep(.31,.69,x));
    return mix(col,vec3(1.,.982,.802),smoothstep(.66,1.07,x));
  }
  void main() {
    vec3 n = normalize(normalV);
    vec3 eye = normalize(view);
    vec3 ray = reflect(-eye,n);
    float key = dot(ray,vec3(.6,.8,.11));
    float glint = .3 * light(key,.073) + .23 * light(key+.29,.048) + .28 * light(key-.47,.105);
    float l = .45 + .29 * ray.y + .17 * n.y + glint;
    float r = length(local.xy);
    float a = atan(local.y,local.x);
    float brush = sin(554.*r) * .025;
    if (part < -.5) {
      l = .08;
    } else if (part > .5) {
      if (local.z > .062) l = .64 + .15 * local.y + .09 * ray.y + glint + brush*.28;
      else if (local.z < .045) l *= .46;
    } else if (r < .67) {
      float satin = .5 + .5 * cos(2.*a + 3.*key);
      l = .26 + .16*satin + .12*local.y + .32*glint + brush;
      l -= .12 * light(r-.66,.025);
      if (r > .535) {
        float tracks = abs(fract(14.*r + .24 * sin(24.*a))-.5);
        l += .065 * smoothstep(.2,.43,tracks);
      }
    } else if (r > .758 && r < .852) {
      float stamp = smoothstep(-.27,.24,cos(80.*a));
      l = .21 + stamp * (.39 + glint + .23*cos(2.*a - key));
    } else if (r > .982 && abs(local.z) < .085) {
      l = .285 + .23*ray.y + .66*glint + .18*cos(128.*a) + .12*sin(128.*a);
    } else {
      l += .27*cos(2.*a + key) + .18*light(r-.963,.017) + brush;
    }
    gl_FragColor = vec4(gold(l),1.);
  }`

function mint() {
  const profile = [
    [0, -0.11],
    [0.95, -0.11],
    [0.982, -0.1],
    [1, -0.08],
    [1, 0.08],
    [0.989, 0.104],
    [0.965, 0.12],
    [0.939, 0.12],
    [0.915, 0.095],
    [0.894, 0.118],
    [0.878, 0.118],
    [0.853, 0.088],
    [0.758, 0.088],
    [0.744, 0.111],
    [0.721, 0.111],
    [0.708, 0.09],
    [0.692, 0.107],
    [0.678, 0.107],
    [0.665, 0.086],
    [0, 0.086],
  ].map(([r, z]) => new Vector2(r, z))
  const body = new LatheGeometry(profile, 256).rotateX(Math.PI / 2)
  const vertices = body.getAttribute('position')
  // Each pair of outside columns forms one cut in the reeded edge.
  for (let col = 1; col < 256; col += 2) {
    for (const edge of [3, 4]) {
      const i = col * profile.length + edge
      vertices.setXY(i, vertices.getX(i) * 0.985, vertices.getY(i) * 0.985)
    }
  }
  const stamp = new ExtrudeGeometry(die, {
    depth: 4.8,
    bevelThickness: 1.7,
    bevelSize: 1.35,
    bevelSegments: 3,
    curveSegments: 14,
  }).scale(0.01, 0.01, 0.01)
  const shadow = new ShapeGeometry(die).scale(0.0105, 0.0105, 0.01)
  const scene = new Scene()
  const meshes = [body, stamp, shadow].map((geometry, i) => {
    const mesh = new Mesh(
      geometry,
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: { part: { value: [0, 1, -1][i] } },
      }),
    )
    if (i === 1) mesh.position.z = 0.102
    if (i === 2) mesh.position.set(0.019, -0.034, 0.088)
    scene.add(mesh)
    return mesh
  })
  return {
    scene,
    dispose() {
      for (const mesh of meshes) {
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
    },
  }
}

export function BitcoinCoin({ motion = true }: { motion?: boolean }) {
  const id = useId()
  const canvas = useRef<HTMLCanvasElement>(null)
  const poster = useRef<SVGSVGElement>(null)
  const enabled = useRef(motion)
  const refresh = useRef(() => {})
  useEffect(() => {
    enabled.current = motion
    refresh.current()
  }, [motion])
  useEffect(() => {
    const node = canvas.current!
    const fallback = poster.current!
    const context = node.getContext('webgl2', {
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    })
    if (!context) return
    const renderer = new WebGLRenderer({ canvas: node, context, alpha: true, antialias: true })
    const camera = new PerspectiveCamera(24.5, 1, 0.1, 10)
    camera.position.z = 5.2
    const coin = mint()
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0,
      last = 0,
      time = 0,
      width = 0,
      height = 0,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0
    let visible = false,
      moving = false
    function render(now: number) {
      frame = 0
      if (moving) frame = requestAnimationFrame(render)
      if (last && now - last < 32) return
      const dt = Math.min(70, now - last)
      last = now
      if (moving) time += dt / 1000
      const step = 1 - Math.exp(-dt / 130)
      x = moving ? x + (tx - x) * step : 0
      y = moving ? y + (ty - y) * step : 0
      coin.scene.rotation.set(
        -0.2 + 0.12 * Math.sin(time * 0.85) - y * 0.24,
        -0.47 + 0.22 * Math.sin(time * 0.73) + x * 0.35,
        -0.23 + 0.07 * Math.sin(time * 0.62),
        'YXZ',
      )
      coin.scene.position.y = 0.036 * Math.sin(time * 1.28)
      renderer.render(coin.scene, camera)
      if (!fallback.style.visibility) fallback.style.visibility = 'hidden'
    }
    const ancestors: HTMLElement[] = []
    const hidden = () => ancestors.some((el) => el.inert || el.hidden || el.style.visibility === 'hidden')
    function sync() {
      cancelAnimationFrame(frame)
      last = 0
      moving = enabled.current && !reduced.matches && !node.closest('[data-fm-motion="off"]')
      if (
        !visible ||
        !width ||
        !height ||
        document.hidden ||
        renderer.getContext().isContextLost() ||
        hidden()
      )
        return
      frame = requestAnimationFrame(render)
    }
    refresh.current = sync
    let wasHidden = false
    const changes = new MutationObserver((records) => {
      const next = hidden()
      if (next !== wasHidden || records.some((r) => r.attributeName === 'data-fm-motion')) sync()
      wasHidden = next
    })
    for (let el = node.parentElement; el; el = el.parentElement) {
      ancestors.push(el)
      changes.observe(el, { attributeFilter: ['inert', 'hidden', 'style', 'data-fm-motion'] })
    }
    wasHidden = hidden()
    const resize = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width
      height = entry.contentRect.height
      if (!width || !height) return sync()
      const density = Math.min(2.5, 480 / Math.max(width, height))
      renderer.setSize(Math.round(width * density), Math.round(height * density), false)
      camera.aspect = width / height
      camera.zoom = Math.min(1, camera.aspect)
      camera.updateProjectionMatrix()
      sync()
    })
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    const move = (event: PointerEvent) => {
      if (!moving) return
      const rect = node.getBoundingClientRect()
      tx = Math.max(-1, Math.min(1, (2 * (event.clientX - rect.left)) / rect.width - 1))
      ty = Math.max(-1, Math.min(1, (2 * (event.clientY - rect.top)) / rect.height - 1))
    }
    const reset = () => {
      tx = ty = 0
    }
    const lost = () => {
      fallback.style.visibility = ''
      sync()
    }
    node.addEventListener('pointermove', move)
    node.addEventListener('pointerleave', reset)
    node.addEventListener('webglcontextlost', lost)
    node.addEventListener('webglcontextrestored', sync)
    document.addEventListener('visibilitychange', sync)
    reduced.addEventListener('change', sync)
    resize.observe(node)
    intersection.observe(node)
    return () => {
      cancelAnimationFrame(frame)
      refresh.current = () => {}
      changes.disconnect()
      intersection.disconnect()
      resize.disconnect()
      node.removeEventListener('pointermove', move)
      node.removeEventListener('pointerleave', reset)
      node.removeEventListener('webglcontextlost', lost)
      node.removeEventListener('webglcontextrestored', sync)
      document.removeEventListener('visibilitychange', sync)
      reduced.removeEventListener('change', sync)
      coin.dispose()
      renderer.dispose()
      if (!node.isConnected) renderer.forceContextLoss()
      fallback.style.visibility = ''
    }
  }, [])
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        aspectRatio: 1,
        filter: 'drop-shadow(0 6px 5px #0006)',
      }}
    >
      <svg ref={poster} width="100%" height="100%" viewBox="-112 -112 224 224" style={{ display: 'block' }}>
        <defs>
          <linearGradient id={id} x2=".65" y2="1">
            {['#a4470c', '#fff7b4', '#feb233', '#bf5808', '#ffd464', '#fff0a5'].map((color, i) => (
              <stop key={color} offset={i / 5} stopColor={color} />
            ))}
          </linearGradient>
        </defs>
        <g transform="rotate(12) scale(.9 1)" fill={'url(#' + id + ')'}>
          <circle cx="8" cy="3" r="100" fill="#a94b06" />
          <circle r="100" />
          <circle r="84" stroke="#6e2d01" strokeWidth="8" strokeDasharray="3 4" />
          <circle r="70" fill="#ad5209" stroke="#ffe17c" strokeWidth="3" />
          <path d={outline} fillRule="evenodd" stroke="#663002" strokeWidth="2" />
        </g>
      </svg>
      <canvas ref={canvas} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
    </div>
  )
}
