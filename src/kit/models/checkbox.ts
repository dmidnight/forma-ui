import { decal, gradient, group, rect, shadow, shell, tint, type Model } from '../studio'

export const checkbox: Model = {
  width: 204,
  height: 204,
  tilt: 0.35,
  build(root, accent) {
    const body = group(root, 0, 0, -4)
    shadow(body, 100, 100, 22, -1, 14, 12)
    shell(body, { w: 103, r: 23, z: 0, depth: 10, bevel: 3 })
    shell(body, { w: 95, r: 20, z: 10, depth: 3, finish: 'ink' })
    const cap = group(body, 13)
    shell(cap, { w: 85, r: 17, z: 0, depth: 14, bevel: 3 })
    const check = decal(cap, 86, 86, 14.2, (c) => {
      rect(c, 81, 81, 15)
      c.fillStyle = gradient(c, 81, [tint(accent, 0.28), accent])
      c.fill()
      c.strokeStyle = '#211916'
      c.lineWidth = 7
      c.lineCap = 'round'
      c.lineJoin = 'round'
      c.stroke(new Path2D('M-17 0 L-5 12 L18 -13'))
    })
    return ({ value, press }) => {
      cap.position.z = 13 - press * 6 - value * 3
      check.mesh.material.opacity = value
      check.mesh.scale.setScalar(0.55 + 0.45 * value)
      check.mesh.rotation.z = (1 - value) * 0.55
    }
  },
}
