'use client'

import type { ReactNode } from 'react'
import './display.css'

export type TypographyProps = {
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'small' | 'code'
  children: ReactNode
  className?: string
}

export function Typography({ as: Tag = 'p', children, className = '' }: TypographyProps) {
  return <Tag className={`fm-d-type ${className}`}>{children}</Tag>
}
