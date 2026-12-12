'use client'
import { type ReactNode } from 'react'
import { Depth } from './_depth'
import './layout.css'

export { Depth }

export type CardProps = {
  children: ReactNode
  title?: ReactNode
  description?: ReactNode
  footer?: ReactNode
  className?: string
  tilt?: boolean
}
export function Card({ children, title, description, footer, className = '', tilt = true }: CardProps) {
  const Frame = tilt ? Depth : 'div'
  return (
    <Frame className={'fm-panel fm-card ' + className}>
      {(title || description) && (
        <div className="fm-card-heading">
          {title && <strong>{title}</strong>}
          {description && <div>{description}</div>}
        </div>
      )}
      {children}
      {footer && <div className="fm-card-footer">{footer}</div>}
    </Frame>
  )
}
