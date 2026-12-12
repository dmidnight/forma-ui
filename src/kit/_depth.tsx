'use client'
import { useEffect, useRef, type HTMLAttributes } from 'react'
import { Euler, Matrix4, Quaternion } from 'three'
import './surfaces.css'

// A DOM surface keeps text sharp and form controls accessible as the view tilts.
export function Depth({
  className = '',
  children,
  angle = 0,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { angle?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = ref.current!
    const orientation = new Quaternion(),
      target = new Quaternion(),
      matrix = new Matrix4()
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const radians = (angle * Math.PI) / 180
    let id = 0,
      last = 0,
      x = 0,
      y = 0
    const tick = (now: number) => {
      id = 0
      const dt = Math.min(50, now - last)
      last = now
      const theme = getComputedStyle(node)
      const stop =
        media.matches ||
        node.closest('[data-fm-motion="off"]') ||
        theme.getPropertyValue('--fm-motion').trim() === '0'
      const strength = stop ? 0 : parseFloat(theme.getPropertyValue('--fm-depth') || '1')
      target.setFromEuler(new Euler(-y * 0.1 * strength, radians + x * 0.15 * strength, 0))
      orientation.slerp(target, stop ? 1 : 1 - Math.exp(-dt / 65))
      if (orientation.angleTo(target) < 0.001) orientation.copy(target)
      else id = requestAnimationFrame(tick)
      const neutral = x === 0 && y === 0 && !radians && !id
      node.style.transform = neutral
        ? ''
        : 'perspective(840px) matrix3d(' +
          matrix.makeRotationFromQuaternion(orientation).elements.join(',') +
          ')'
    }
    const start = () => {
      if (!id) id = requestAnimationFrame(tick)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || node.querySelector(':popover-open,dialog[open],[aria-expanded=true]'))
        return reset()
      const b = node.getBoundingClientRect()
      if (!b.width || !b.height) return
      x = Math.min(1, Math.max(-1, (2 * (e.clientX - b.left)) / b.width - 1))
      y = Math.min(1, Math.max(-1, (2 * (e.clientY - b.top)) / b.height - 1))
      start()
    }
    function reset() {
      x = y = 0
      start()
    }
    node.addEventListener('pointermove', move)
    node.addEventListener('pointerleave', reset)
    node.addEventListener('pointerdown', reset)
    if (angle) start()
    return () => {
      cancelAnimationFrame(id)
      node.removeEventListener('pointermove', move)
      node.removeEventListener('pointerleave', reset)
      node.removeEventListener('pointerdown', reset)
      node.style.transform = ''
    }
  }, [angle])
  return (
    <div ref={ref} className={'fm-depth ' + className} {...rest}>
      {children}
    </div>
  )
}
