import { decal, face, group, machined, rect, shadow, shell, tint, type Model } from '../studio'

export const toggleSwitch: Model = {
  width: 270,
  height: 192,
  tilt: 0.28,
  build(root, accent) {
    const base = group(root, 0, 0, -4)
    shadow(base, 164, 83, 42, -1, 16, 14)
    shell(base, { w: 172, h: 88, z: 0, depth: 11, bevel: 3, finish: 'graphite' })
    shell(base, { w: 164, h: 80, z: 11, depth: 3, bevel: 1, finish: 'ink' })
    const rail = decal(base, 162, 78, 14.2, (c) => {
      face(c, 158, 74, 37, [tint(accent, -0.5), accent, tint(accent, 0.08), accent, tint(accent, -0.16)])
      c.fillStyle = '#fff'
      c.shadowColor = '#fff8'
      c.shadowBlur = 12
      rect(c, 4, 20, 2, -38, 0)
      c.fill()
    })
    const off = decal(base, 32, 32, 14.3, (c) => {
      c.lineWidth = 3
      c.strokeStyle = '#a2a4ab'
      rect(c, 18, 18, 9)
      c.stroke()
    })
    off.mesh.position.x = 38
    const cap = group(base, 14.6)
    shadow(cap, 67, 66, 33, 0, 6, 4)
    shell(cap, { w: 70, z: 0, depth: 12, bevel: 2, grooves: 76, finish: 'steel' })
    shell(cap, {
      w: 68,
      z: 12,
      depth: 5,
      bevel: 2,
      finish: 'aluminum',
      surface: (c, w) => machined(c, w / 2, true),
    })
    decal(cap, 30, 30, 17.2, (c) => {
      for (let i = -1; i <= 1; i++) {
        rect(c, 2.8, 18, 1.4, i * 6, 1)
        c.fillStyle = '#ffffffac'
        c.fill()
        rect(c, 2.8, 18, 1.4, i * 6, 0)
        c.fillStyle = '#0006'
        c.fill()
      }
    })
    return ({ value, press }) => {
      rail.mesh.material.opacity = value
      off.mesh.material.opacity = 1 - value
      cap.position.x = (value - 0.5) * 82
      cap.position.z = 14.6 - 3 * press
    }
  },
}
