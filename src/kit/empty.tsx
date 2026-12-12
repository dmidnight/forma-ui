'use client'

import type { ReactNode } from 'react'
import { Orbit } from 'lucide-react'
import './display.css'

export type EmptyProps = {
  title: string
  children?: ReactNode
  action?: ReactNode
  className?: string
}

export function Empty({ title, children, action, className = '' }: EmptyProps) {
  return (
    <div className={`fm-well fm-d-empty ${className}`}>
      <span className="fm-d-tile">
        <Orbit size={28} aria-hidden="true" />
      </span>
      <div className="fm-d-copy">
        <strong>{title}</strong>
        {children && <div>{children}</div>}
      </div>
      {action}
    </div>
  )
}
