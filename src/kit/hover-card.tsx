'use client'

import { useState } from 'react'
import { HoverCard as Root, HoverCardTrigger, HoverCardContent } from '@ui-sdk/react/hover-card'
import { type OpenProps, navClass } from './_navigation'
import './navigation.css'

export type HoverCardProps = OpenProps & { href?: string }

export function HoverCard({
  label,
  href,
  className,
  children,
  open,
  defaultOpen,
  onOpenChange,
}: HoverCardProps) {
  const [shown, setShown] = useState(defaultOpen ?? false)
  function change(next: boolean) {
    setShown(next)
    onOpenChange?.(next)
  }
  return (
    <Root delay={180} open={open ?? shown} onOpenChange={change}>
      <HoverCardTrigger
        href={href}
        className={navClass('fm-key fm-nav-key', className)}
        render={href ? undefined : <button type="button" />}
        onClick={href ? undefined : () => change(!(open ?? shown))}
      >
        <span className="fm-nav-light" />
        {label}
      </HoverCardTrigger>
      <HoverCardContent side="top" sideOffset={9} className="fm-panel fm-nav-pop fm-nav-card">
        {children}
      </HoverCardContent>
    </Root>
  )
}
