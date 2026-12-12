'use client'

import type { ReactNode } from 'react'
import { Field as Root, FieldLabel, FieldDescription, FieldError } from '@ui-sdk/react/field'
import { Input } from './input'
import './forms.css'

export type FieldProps = {
  label: string
  children?: ReactNode
  description?: ReactNode
  error?: string
  disabled?: boolean
  placeholder?: string
  name?: string
  className?: string
}

export function Field({
  label,
  description,
  error,
  placeholder,
  children,
  className = '',
  ...props
}: FieldProps) {
  return (
    <Root {...props} className={`fm-field ${className}`} invalid={error ? true : undefined}>
      <FieldLabel className="fm-caption">{label}</FieldLabel>
      {children ?? <Input placeholder={placeholder} />}
      {description && <FieldDescription className="fm-field-note">{description}</FieldDescription>}
      <FieldError className="fm-field-error">{error}</FieldError>
    </Root>
  )
}
