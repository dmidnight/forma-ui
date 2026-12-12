import { group, shell, tint, type Model } from '../studio'

export const loader: Model = {
  width: 200,
  height: 200,
  tilt: 0.27,
  animate: true,
  build(root, accent) {
    const orbit = group(root)
    const segments = Array.from({ length: 16 }, (_, i) => {
      const joint = group(orbit)
      joint.rotation.z = (i * Math.PI) / 8
      const part = group(joint, 0, 0, 46)
      shell(part, {
        w: 12,
        h: 30,
        r: 6,
        z: 0,
        depth: 10,
        bevel: 2,
        finish: 'color',
        color: i < 8 ? tint(accent, i === 0 ? 0.34 : -i * 0.1) : '#292b31',
      })
      return part
    })
    return ({ time }) => {
      orbit.rotation.z = -time * 3.6
      segments.forEach((part, i) => {
        part.position.z = Math.cos(i * 0.4) * 5
      })
    }
  },
}
