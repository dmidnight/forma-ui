import { decal, group, machined, shadow, shell, tau, type Model } from '../studio'

export const powerButton: Model = {
  width: 226,
  height: 224,
  tilt: 0.33,
  build(root, accent) {
    const base = group(root, 0, 0, -5)
    shadow(base, 119, 119, 60, -1, 16, 12)
    shell(base, { w: 124, z: 0, depth: 10, bevel: 3, finish: 'steel' })
    shell(base, { w: 118, z: 10, depth: 3, finish: 'ink' })
    const halo = decal(base, 155, 155, 13.1, (c) => {
      c.shadowColor = accent
      c.shadowBlur = 25
      c.strokeStyle = accent
      c.lineWidth = 5
      c.beginPath()
      c.arc(0, 0, 54, 0, tau)
      c.stroke()
      c.stroke()
    })
    const cap = group(base, 13)
    shell(cap, {
      w: 102,
      z: 0,
      depth: 12,
      bevel: 4,
      finish: 'graphite',
      surface: (c, w) => machined(c, w / 2),
    })
    const icons = ['#909095', accent].map((color) =>
      decal(cap, 75, 75, 12.2, (c) => {
        c.beginPath()
        c.arc(0, 1, 19, -1, Math.PI + 1)
        c.moveTo(0, -22)
        c.lineTo(0, -3)
        c.lineWidth = 4.5
        c.strokeStyle = color
        c.lineCap = 'round'
        if (color === accent) {
          c.shadowColor = color
          c.shadowBlur = 22
        }
        c.stroke()
      }),
    )
    return ({ value, press }) => {
      halo.mesh.material.opacity = value
      icons[1].mesh.material.opacity = value
      icons[0].mesh.material.opacity = 1 - value
      cap.position.z = 13 - press * 8 - value * 2
    }
  },
}
