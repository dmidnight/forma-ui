'use client'

import './display.css'

export type SpinnerProps = { size?: number; label?: string; className?: string }

export function Spinner({ size = 36, label = 'Loading', className = '' }: SpinnerProps) {
  return (
    <span role="status" className={`fm-d-spinner ${className}`} style={{ fontSize: size }}>
      <span className="fm-d-hidden">{label}</span>
      <span className="fm-d-orbit" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </span>
  )
}
