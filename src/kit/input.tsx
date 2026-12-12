'use client'

import type { ComponentProps } from 'react'
import { Input as Root } from '@ui-sdk/react/input'
import './forms.css'

export type InputProps = Omit<ComponentProps<typeof Root>, 'className'> & {
  label?: string
  className?: string
}

export function Input({ label, className = '', ...props }: InputProps) {
  return <Root aria-label={label} {...props} className={`fm-text-field fm-well ${className}`} />
}
