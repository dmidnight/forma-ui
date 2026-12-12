import { decal, group, machined, rect, shadow, shell, tint, type Model } from '../studio'

export const rotaryKnob: Model = {
  width: 240,
  height: 230,
  tilt: 0.28,
  build(root, accent) {
    const body = group(root, 0, 0, -3)
    const scale = decal(body, 194, 194, -1)
    let mark = -1
    shadow(body, 118, 118, 59, 0, 11, 10)
    shell(body, { w: 122, z: 0, depth: 5, finish: 'ink' })
    shell(body, { w: 116, z: 5, depth: 4, finish: 'steel', bevel: 1 })
    const dial = group(body, 9)
    shell(dial, { w: 114, z: 0, depth: 25, finish: 'graphite', grooves: 104, bevel: 3 })
    shell(dial, { w: 108, z: 25, depth: 2, finish: 'steel', bevel: 0.8 })
    shell(dial, { w: 105, z: 27, depth: 2, bevel: 0.8, surface: (c, w) => machined(c, w / 2) })
    const marker = group(dial, 29.2)
    decal(marker, 18, 36, 0, (c) => {
      rect(c, 5.5, 22, 2.6)
      c.fillStyle = '#16171a'
      c.fill()
      rect(c, 3.7, 20, 2)
      c.shadowBlur = 16
      c.shadowColor = accent
      c.fillStyle = tint(accent, 0.15)
      c.fill()
    }).mesh.position.y = 37
    return ({ value, press }) => {
      dial.position.z = 9 - press * 3
      marker.rotation.z = (0.5 - value) * Math.PI * 1.5
      const active = Math.round(value * 48)
      if (mark === active) return
      mark = active
      scale.paint((c) => {
        c.rotate(-Math.PI * 0.75)
        for (let i = 0; i <= 48; i++) {
          const major = i % 4 === 0
          c.shadowColor = accent
          c.shadowBlur = i <= active ? 9 : 0
          c.fillStyle = i <= active ? tint(accent, 0.1) : major ? '#939599' : '#525459'
          rect(c, major ? 2.8 : 2, major ? 12 : 7, 1.2, 0, major ? -78 : -75.5)
          c.fill()
          c.rotate((Math.PI * 1.5) / 48)
        }
      })
    }
  },
}
