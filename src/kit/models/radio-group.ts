import { decal, group, rect, shadow, shell, type Model } from '../studio'

export const radioGroup: Model = {
  width: 312,
  height: 162,
  tilt: 0.28,
  build(root, accent, labels) {
    const buttons = [0, 1, 2].map((i) => {
      const frame = group(root, 0, (i - 1) * 80, -2)
      decal(frame, 78, 20, 1, (c) => {
        c.font = '500 12px system-ui, sans-serif'
        c.textAlign = 'center'
        c.fillStyle = '#bcc0c8'
        c.fillText(labels[i], 0, 4, 74)
      }).mesh.position.y = -52
      shadow(frame, 62, 62, 31, -1, 10, 10)
      shell(frame, { w: 63, z: 0, depth: 10, bevel: 3, finish: 'steel' })
      shell(frame, { w: 56, z: 10, depth: 4, finish: 'ink' })
      const cap = group(frame, 14)
      shell(cap, { w: 44, z: 0, depth: 7, bevel: 2 })
      const active = decal(cap, 56, 56, 7.2, (c) => {
        rect(c, 24, 24, 12)
        c.fillStyle = accent
        c.shadowColor = accent
        c.shadowBlur = 23
        c.fill()
      })
      return { active, cap }
    })
    return ({ value }) => {
      buttons.forEach(({ cap, active }, i) => {
        const selected = Math.max(0, 1 - Math.abs(value - i))
        cap.position.z = 14 - selected * 5
        active.mesh.material.opacity = selected
        active.mesh.scale.setScalar(0.5 + selected * 0.5)
      })
    }
  },
}
