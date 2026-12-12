'use client'

import type { ReactNode } from 'react'
import './display.css'

export type BadgeProps = {
  children: ReactNode
  variant?: 'accent' | 'neutral' | 'success'
  className?: string
}

export function Badge({ children, variant = 'accent', className = '' }: BadgeProps) {
  return (
    <span className={`fm-d-badge ${className}`} data-variant={variant}>
      {children}
    </span>
  )
}
