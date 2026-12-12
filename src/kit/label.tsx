'use client'

import type { ComponentProps, ReactNode } from 'react'
import { Label as Root } from '@ui-sdk/react/label'
import { Checkbox, CheckboxIndicator } from '@ui-sdk/react/checkbox'
import { Check } from 'lucide-react'
import './forms.css'

export type LabelProps = Omit<ComponentProps<typeof Root>, 'className' | 'children'> & {
  children?: ReactNode
  className?: string
  checkable?: boolean
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
}

export function Label({
  className = '',
  children,
  checkable,
  checked,
  defaultChecked,
  onCheckedChange,
  ...props
}: LabelProps) {
  return (
    <Root {...props} className={`fm-caption fm-caption-plate fm-panel ${className}`}>
      {checkable && (
        <Checkbox
          checked={checked}
          defaultChecked={defaultChecked}
          onCheckedChange={(value) => onCheckedChange?.(value === true)}
          className="fm-plate-check"
        >
          <CheckboxIndicator>
            <Check size={14} aria-hidden />
          </CheckboxIndicator>
        </Checkbox>
      )}
      {children}
    </Root>
  )
}
