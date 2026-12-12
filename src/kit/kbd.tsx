'use client'

import type { ReactNode } from 'react'
import './display.css'

export type KbdProps = { children: ReactNode; className?: string }

export function Kbd({ children, className = '' }: KbdProps) {
  return <kbd className={`fm-d-kbd ${className}`}>{children}</kbd>
}
