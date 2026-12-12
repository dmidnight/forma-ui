'use client'

import type { ReactNode } from 'react'
import { Button } from '@ui-sdk/react/button'
import { CircleCheck, TriangleAlert, X } from 'lucide-react'
import './display.css'

export type AlertProps = {
  title: string
  children?: ReactNode
  variant?: 'default' | 'warning'
  onDismiss?: () => void
  className?: string
}

export function Alert({ title, children, variant = 'default', onDismiss, className = '' }: AlertProps) {
  const warning = variant === 'warning'
  const Icon = warning ? TriangleAlert : CircleCheck
  return (
    <div className={`fm-panel fm-d-row fm-d-alert ${className}`} data-variant={variant}>
      <span className="fm-d-tile" aria-hidden="true">
        <Icon size={20} />
      </span>
      <div role={warning ? 'alert' : 'status'} className="fm-d-copy">
        <strong>{title}</strong>
        {children && <div>{children}</div>}
      </div>
      {onDismiss && (
        <Button aria-label={`Dismiss ${title}`} className="fm-d-action" onClick={onDismiss}>
          <X size={16} aria-hidden="true" />
        </Button>
      )}
    </div>
  )
}
