'use client'

import type { ReactNode } from 'react'
import './display.css'

export type MarkerProps = { children: ReactNode; icon?: ReactNode; className?: string }

export function Marker({ children, icon, className = '' }: MarkerProps) {
  return (
    <div className={`fm-d-marker ${className}`}>
      <span>
        {icon}
        {children}
      </span>
    </div>
  )
}
