'use client'
import type { ReactNode } from 'react'
import { Depth } from './_depth'
import './layout.css'

export function AspectRatio({
  ratio = 16 / 9,
  children,
  className = '',
}: {
  ratio?: number
  children: ReactNode
  className?: string
}) {
  return (
    <Depth className={'fm-well fm-ratio ' + className} style={{ aspectRatio: ratio }}>
      {children}
    </Depth>
  )
}
