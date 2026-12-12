'use client'

import {
  Select as Root,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from '@ui-sdk/react/select'
import { Check, ChevronDown } from 'lucide-react'
import type { ListProps } from './_forms'
import './forms.css'

export type SelectProps = ListProps

export function Select({
  label,
  options,
  placeholder = 'Choose…',
  onValueChange,
  className = '',
  ...props
}: SelectProps) {
  return (
    <Root<string>
      {...props}
      items={[...options]}
      placeholder={placeholder}
      onValueChange={(value) => onValueChange?.(value ?? '')}
    >
      <SelectTrigger aria-label={label} className={`fm-key fm-picker-button ${className}`}>
        <SelectValue />
        <ChevronDown size={16} aria-hidden />
      </SelectTrigger>
      <SelectContent sideOffset={7} alignItemWithTrigger={false} className="fm-picker-menu fm-panel">
        {options.map((option) => (
          <SelectItem className="fm-menu-choice" key={option} value={option} label={option}>
            {option}
            <SelectItemIndicator>
              <Check size={15} aria-hidden />
            </SelectItemIndicator>
          </SelectItem>
        ))}
      </SelectContent>
    </Root>
  )
}
