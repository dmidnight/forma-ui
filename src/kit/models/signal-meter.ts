import { decal, group, rect, shadow, shell, tint, type Model } from '../studio'

export const signalMeter: Model = {
  width: 326,
  height: 194,
  tilt: 0.2,
  build(root, accent) {
    const body = group(root, 0, 0, -2)
    shadow(body, 242, 100, 18, -1, 14, 12)
    shell(body, { w: 242, h: 100, r: 19, z: 0, depth: 11, bevel: 3 })
    shell(body, { w: 228, h: 87, r: 14, z: 11, depth: 3, finish: 'ink' })
    const lights = decal(body, 215, 76, 14.2)
    let last = -1
    return ({ value }) => {
      const level = Math.round(value * 25)
      if (level === last) return
      last = level
      lights.paint((c) => {
        for (let i = 0; i < 25; i++) {
          const on = i < level
          c.fillStyle = on ? tint(accent, (24 - i) * 0.018) : '#303236'
          c.shadowColor = accent
          c.shadowBlur = on ? 10 : 0
          for (let j = 0; j < 3 + Math.floor((i * 8) / 24); j++) {
            rect(c, 5.5, 3.9, 1, (i - 12) * 8.3, 28 - j * 5.6)
            c.fill()
          }
        }
      })
    }
  },
}
