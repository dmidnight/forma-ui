'use client'

import type { ComponentProps, ReactNode } from 'react'
import { Toggle as Root } from '@ui-sdk/react/toggle'
import './forms.css'

export type ToggleProps = Omit<ComponentProps<typeof Root>, 'className' | 'children'> & {
  label: string
  children?: ReactNode
  className?: string
}

export function Toggle({ label, className = '', children, ...props }: ToggleProps) {
  return (
    <Root {...props} aria-label={label} className={`fm-key fm-latch ${className}`}>
      <span className="fm-lamp" aria-hidden />
      {children ?? label}
    </Root>
  )
}
