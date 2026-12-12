import { decal, group, rect, shadow, shell, type Model } from '../studio'

export const stepper: Model = {
  width: 310,
  height: 174,
  tilt: 0.28,
  build(root, accent) {
    const base = group(root, 0, 0, -3)
    shadow(base, 224, 78, 18, -1, 15, 12)
    shell(base, { w: 224, h: 78, r: 20, z: 0, depth: 10, bevel: 3 })
    shell(base, { w: 218, h: 71, r: 17, z: 10, depth: 3, finish: 'ink' })
    const caps = [-1, 1].map((dir) => {
      const key = group(base, 13, dir * 77)
      shell(key, { w: 62, h: 65, r: 14, z: 0, depth: 11, bevel: 3 })
      decal(key, 35, 35, 11.3, (c) => {
        c.fillStyle = dir === 1 ? accent : '#e9e9ee'
        rect(c, 23, 3, 1.5)
        c.fill()
        if (dir === 1) {
          rect(c, 3, 23, 1.5)
          c.fill()
        }
      })
      return key
    })
    return ({ value, target }) => {
      caps.forEach((key, i) => {
        const d = (target - value) * (i ? 1 : -1)
        key.position.z = 13 - 7 * Math.sin(Math.PI * Math.min(1, Math.max(0, d)))
      })
    }
  },
}
