'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { Button as Root, type ButtonProps as SDKButtonProps } from '@ui-sdk/react/button'
import { Check, LoaderCircle } from 'lucide-react'
import './forms.css'

export type ButtonProps = Omit<SDKButtonProps, 'children' | 'className'> & {
  children: ReactNode
  className?: string
  variant?: 'primary' | 'secondary' | 'ghost'
  feedback?: string
  label?: string
}

export function Button({
  children,
  className = '',
  variant = 'primary',
  feedback,
  onClick,
  label,
  ...props
}: ButtonProps) {
  const [confirmation, confirm] = useState(0)
  useEffect(() => {
    if (!confirmation) return
    const timer = setTimeout(() => confirm(0), 1300)
    return () => clearTimeout(timer)
  }, [confirmation])
  return (
    <Root
      aria-label={label ?? (typeof children === 'string' ? children : undefined)}
      {...props}
      className={`fm-key fm-button fm-${variant} ${className}`}
      data-feedback={confirmation ? '' : undefined}
      onClick={(event, details) => {
        const response = onClick?.(event, details)
        if (!feedback) return response
        const done = () => confirm((count) => count + 1)
        if (response instanceof Promise) return response.then(done)
        done()
      }}
    >
      {({ pending }) => (
        <>
          {pending ? (
            <LoaderCircle size={16} aria-hidden className="fm-busy" />
          ) : confirmation ? (
            <Check size={16} aria-hidden />
          ) : null}
          {confirmation ? feedback : children}
          {feedback && (
            <span className="fm-form-hidden" role="status">
              {confirmation ? feedback : ''}
            </span>
          )}
        </>
      )}
    </Root>
  )
}
