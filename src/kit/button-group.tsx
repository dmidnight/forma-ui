'use client'

import { useState, type ReactNode } from 'react'
import { Toolbar, ToolbarButton } from '@ui-sdk/react/toolbar'
import './forms.css'

export type ButtonGroupProps = {
  label: string
  actions: readonly (string | { label: string; icon?: ReactNode; disabled?: boolean })[]
  onAction?: (label: string) => void
  className?: string
  disabled?: boolean
}

export function ButtonGroup({ actions, label, onAction, className = '', disabled }: ButtonGroupProps) {
  const [last, setLast] = useState('')
  return (
    <Toolbar aria-label={label} disabled={disabled} className={`fm-action-strip fm-well ${className}`}>
      {actions.map((action) => {
        const item = typeof action === 'string' ? { label: action } : action
        return (
          <ToolbarButton
            key={item.label}
            className="fm-key fm-strip-key"
            aria-label={item.label}
            disabled={item.disabled}
            data-hit={last === item.label ? '' : undefined}
            onClick={() => {
              setLast(item.label)
              onAction?.(item.label)
            }}
            onAnimationEnd={() => setLast((current) => (current === item.label ? '' : current))}
          >
            {item.icon ?? item.label}
          </ToolbarButton>
        )
      })}
    </Toolbar>
  )
}
