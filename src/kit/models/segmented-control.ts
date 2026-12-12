import { decal, gradient, group, rect, shadow, shell, tint, type Model, type Paint } from '../studio'

function icon(c: Paint, index: number) {
  c.lineWidth = 2.25
  c.lineCap = 'round'
  c.lineJoin = 'round'
  if (index === 0) {
    for (let i = 0; i < 4; i++) {
      rect(c, 8, 8, 1.6, i % 2 ? 6 : -6, i < 2 ? -6 : 6)
      c.stroke()
    }
  } else if (index === 1) {
    c.stroke(new Path2D('M -10 -7 h 1 M -4 -7 H10 M -10 0 h 1 M -4 0 H10 M -10 7 h 1 M -4 7 H10'))
  } else {
    c.stroke(new Path2D('M -12 -5 L0 -11 L12 -5 L0 1 Z M -12 0 L0 6 L12 0 M -12 5 L0 11 L12 5'))
  }
}

export const segmentedControl: Model = {
  width: 330,
  height: 164,
  tilt: 0.32,
  build(root, accent, labels) {
    function drawLabel(c: Paint, i: number) {
      if (labels[0] === 'Grid' && labels[1] === 'List' && labels[2] === 'Layers') return icon(c, i)
      c.font = '600 14px system-ui, sans-serif'
      c.fillStyle = c.strokeStyle
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(labels[i], 0, 0, 60)
    }
    const body = group(root, 0, 0, -3)
    shadow(body, 242, 75, 19, -1, 15, 12)
    shell(body, { w: 246, h: 78, r: 20, z: 0, depth: 9, bevel: 3 })
    shell(body, { w: 239, h: 71, r: 17, z: 9, depth: 3, finish: 'ink' })
    const keys = [0, 1, 2].map((i) => {
      const key = group(body, 12, (i - 1) * 78)
      shell(key, { w: 75, h: 65, r: 13, z: 0, depth: 11, bevel: 2.6 })
      const glow = decal(key, 64, 60, 11.2, (c) => {
        c.strokeStyle = '#d5d6d8'
        drawLabel(c, i)
      })
      const lit = decal(key, 74, 65, 11.4, (c) => {
        rect(c, 71, 61, 11)
        c.fillStyle = gradient(c, 61, [tint(accent, 0.22), accent, tint(accent, -0.065)])
        c.fill()
        c.strokeStyle = '#ffffff5a'
        c.lineWidth = 1
        c.stroke()
        c.strokeStyle = '#221b16'
        drawLabel(c, i)
      })
      return { key, glow, lit }
    })
    return ({ value }) => {
      keys.forEach(({ key, glow, lit }, i) => {
        const on = Math.max(0, 1 - Math.abs(value - i))
        key.position.z = 12 - on * 5
        glow.mesh.material.opacity = 1 - on
        lit.mesh.material.opacity = on
      })
    }
  },
}
