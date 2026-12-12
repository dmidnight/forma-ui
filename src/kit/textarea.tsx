'use client'

import type { ComponentProps } from 'react'
import { Textarea as Root } from '@ui-sdk/react/textarea'
import './forms.css'

export type TextareaProps = Omit<ComponentProps<typeof Root>, 'className'> & {
  label?: string
  className?: string
}

export function Textarea({ label, className = '', ...props }: TextareaProps) {
  return (
    <Root
      aria-label={label}
      rows={3}
      {...props}
      className={`fm-text-field fm-writing fm-well ${className}`}
    />
  )
}
