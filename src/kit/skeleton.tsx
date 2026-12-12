'use client'

import type { CSSProperties } from 'react'
import './display.css'

export type SkeletonProps = {
  width?: CSSProperties['width']
  height?: CSSProperties['height']
  circle?: boolean
  className?: string
}

export function Skeleton({ width, height, circle, className = '' }: SkeletonProps) {
  const size = width ?? height ?? 40
  return (
    <span
      aria-hidden="true"
      className={`fm-d-skeleton ${className}`}
      style={
        circle
          ? { width: size, height: size, borderRadius: '50%' }
          : { width: width ?? '100%', height: height ?? 14 }
      }
    />
  )
}
