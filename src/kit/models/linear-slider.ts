import { decal, face, gradient, group, rect, shadow, shell, tint, type Model } from '../studio'

export const linearSlider: Model = {
  width: 338,
  height: 160,
  tilt: 0.24,
  build(root, accent) {
    const body = group(root, 0, 0, -7)
    shadow(body, 256, 38, 14, -1, 11, 10)
    shell(body, { w: 260, h: 40, r: 13, z: 0, depth: 7, bevel: 2 })
    shell(body, { w: 243, h: 19, z: 7, depth: 3, finish: 'ink' })
    decal(body, 250, 16, 0, (c) => {
      for (let i = 0; i <= 40; i++) {
        const major = i % 5 === 0
        c.fillStyle = major ? '#a0a1a5' : '#56575c'
        rect(c, 1.6, major ? 10 : 5, 1, i * 5.5 - 110, major ? -2 : 0.5)
        c.fill()
      }
    }).mesh.position.y = 36
    const light = decal(body, 246, 27, 10.2)
    const thumb = group(body, 10.5)
    shadow(thumb, 37, 54, 10, 0, 7, 5)
    shell(thumb, { w: 40, h: 56, r: 9, z: 0, depth: 11, bevel: 2, finish: 'steel' })
    shell(thumb, {
      w: 39,
      h: 55,
      r: 8,
      z: 11,
      depth: 4,
      bevel: 1.6,
      finish: 'aluminum',
      surface: (c, w, h, r) => {
        face(c, w, h, r, ['#ffffff', '#c2c4c9', '#aaaeb2', '#dfe2e6'], 0.065)
        for (let i = -1; i <= 1; i++) {
          rect(c, 2.7, 24, 1.5, i * 5.6, 0)
          c.fillStyle = '#494b51'
          c.fill()
          c.strokeStyle = '#ffffff9a'
          c.lineWidth = 0.8
          c.stroke()
        }
      },
    })
    let last = -1
    return ({ value, press }) => {
      thumb.position.x = value * 220 - 110
      thumb.position.z = 10.5 - press * 3
      if (last === value) return
      last = value
      light.paint((c) => {
        const w = 6 + value * 220
        rect(c, w, 9, 4.5, -116 + w / 2, 0)
        c.fillStyle = gradient(c, 9, [accent, tint(accent, 0.3), accent])
        c.shadowColor = accent
        c.shadowBlur = 18
        c.fill()
      })
    }
  },
}
