'use client'

import type { ReactNode } from 'react'
import './display.css'

export type BubbleProps = {
  children: ReactNode
  side?: 'left' | 'right'
  className?: string
}

export function Bubble({ children, side = 'left', className = '' }: BubbleProps) {
  return (
    <div className={`fm-panel fm-d-bubble ${className}`} data-side={side}>
      {children}
    </div>
  )
}
