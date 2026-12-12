import { decal, face, group, shadow, shell, tint, type Model } from '../studio'

export const pushButton: Model = {
  width: 232,
  height: 236,
  tilt: 0.46,
  build(root, accent, [legend]) {
    const base = group(root, 0, 0, -7)
    base.rotation.z = -0.17
    shadow(base, 129, 129, 27, -1, 16, 14)
    shell(base, { w: 134, r: 28, z: 0, depth: 10, bevel: 4, finish: 'graphite' })
    shell(base, { w: 124, r: 24, z: 10, depth: 3, finish: 'ink' })
    const cap = group(base, 13)
    shell(cap, {
      w: 112,
      r: 21,
      z: 0,
      depth: 27,
      taper: 6,
      bevel: 5,
      finish: 'color',
      color: accent,
      surface: (c, w, h, r) =>
        face(c, w, h, r, [tint(accent, 0.36), tint(accent, 0.1), accent, tint(accent, 0.05)], 0.055),
    })
    decal(cap, 82, 64, 27.2, (c) => {
      if (legend) {
        c.font = '600 30px system-ui, sans-serif'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillStyle = '#251b18'
        c.fillText(legend, 0, 0, 76)
        return
      }
      c.lineWidth = 4
      c.lineJoin = 'round'
      c.lineCap = 'round'
      const path = new Path2D(
        'M -10 -10 H 10 V 10 H -10 Z M -10 -10 H -17 A 7 7 0 1 1 -10 -17 V 17 A 7 7 0 1 1 -17 10 H 17 A 7 7 0 1 1 10 17 V -17 A 7 7 0 1 1 17 -10 H -10',
      )
      c.strokeStyle = '#fffa'
      c.translate(0, 1)
      c.stroke(path)
      c.translate(0, -1)
      c.strokeStyle = '#251b18'
      c.stroke(path)
    })
    return ({ value, target, press, hover }) => {
      const bounce = Math.sin(Math.min(1, target - value) * Math.PI)
      cap.position.z = 13 - 13 * Math.max(press, bounce)
      base.rotation.z = -0.17 + hover * 0.13
    }
  },
}
