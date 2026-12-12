import { decal, group, rect, shadow, shell, tau, tint, type Model } from '../studio'

export const progressRing: Model = {
  width: 232,
  height: 224,
  tilt: 0.18,
  build(root, accent) {
    const body = group(root, 0, 0, -2)
    shadow(body, 145, 145, 73, -1, 14, 10)
    shell(body, { w: 149, z: 0, depth: 8, bevel: 3 })
    shell(body, { w: 141, z: 8, depth: 3, finish: 'ink' })
    shell(body, { w: 98, z: 11, depth: 4, finish: 'graphite' })
    shell(body, { w: 96, z: 15, depth: 2, finish: 'rubber' })
    const display = decal(body, 162, 162, 17.1)
    let last = -1
    return ({ value }) => {
      const percent = Math.round(value * 100)
      if (percent === last) return
      last = percent
      display.paint((c) => {
        c.save()
        for (let i = 0; i < 100; i++) {
          const on = i < percent
          rect(c, 2.2, 13, 1, 0, -59)
          c.fillStyle = on ? tint(accent, (i / 100) * 0.24) : '#393a3e'
          c.shadowBlur = on ? 9 : 0
          c.shadowColor = accent
          c.fill()
          c.rotate(tau / 100)
        }
        c.restore()
        c.textAlign = 'left'
        c.font = '500 31px "Geist Variable", sans-serif'
        c.fillStyle = '#f6f6f6'
        const width = c.measureText(String(percent)).width
        c.fillText(String(percent), -(width + 17) / 2, 10)
        c.font = '500 16px "Geist Variable", sans-serif'
        c.fillStyle = '#b9bbbe'
        c.fillText('%', (width - 17) / 2 + 2, 9)
      })
    }
  },
}
