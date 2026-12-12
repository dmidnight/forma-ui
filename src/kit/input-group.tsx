'use client'

import type { ReactNode } from 'react'
import { InputGroup as Root, Input, InputClear } from '@ui-sdk/react/input'
import { X } from 'lucide-react'
import type { InputProps } from './input'
import './forms.css'

export type InputGroupProps = InputProps & {
  leading?: ReactNode
  trailing?: ReactNode
  clearable?: boolean
}

export function InputGroup({
  leading,
  trailing,
  label,
  clearable = true,
  className = '',
  ...props
}: InputGroupProps) {
  return (
    <Root className={`fm-entry fm-well ${className}`}>
      {leading && <span className="fm-entry-addon">{leading}</span>}
      <Input aria-label={label} className="fm-entry-control" {...props} />
      {clearable && (
        <InputClear aria-label={label ? 'Clear ' + label : 'Clear input'} className="fm-entry-icon">
          <X aria-hidden size={15} />
        </InputClear>
      )}
      {trailing && <span className="fm-entry-addon">{trailing}</span>}
    </Root>
  )
}
