'use client'

import type { ReactNode } from 'react'
import { Button } from '@ui-sdk/react/button'
import { ChevronRight, Layers } from 'lucide-react'
import './display.css'

export type ItemProps = {
  title: string
  children?: ReactNode
  icon?: ReactNode
  onClick?: () => void
  className?: string
}

export function Item({ title, children, icon, onClick, className = '' }: ItemProps) {
  const content = (
    <>
      <span className="fm-d-tile" aria-hidden="true">
        {icon ?? <Layers size={19} />}
      </span>
      <span className="fm-d-copy">
        <strong>{title}</strong>
        {children}
      </span>
    </>
  )
  const classes = `fm-panel fm-d-row fm-d-item ${className}`
  return onClick ? (
    <Button className={classes} aria-label={title} onClick={onClick}>
      {content}
      <ChevronRight size={16} aria-hidden="true" />
    </Button>
  ) : (
    <div className={classes}>{content}</div>
  )
}
