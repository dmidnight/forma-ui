'use client'

import {
  Drawer as Root,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from '@ui-sdk/react/drawer'
import { PanelBottomOpen, PanelRightOpen, X } from 'lucide-react'
import { type OverlayProps, navClass } from './_navigation'

export function EdgePanel({
  label,
  title,
  className,
  children,
  description,
  actionLabel,
  onAction,
  side,
  ...props
}: OverlayProps & { side: 'left' | 'right' | 'bottom' | 'top' }) {
  const vertical = side === 'bottom' || side === 'top'
  const Icon = vertical ? PanelBottomOpen : PanelRightOpen
  return (
    <Root {...props} side={side}>
      <DrawerTrigger className={navClass('fm-key fm-nav-key', className)}>
        <Icon size={16} aria-hidden />
        {label}
      </DrawerTrigger>
      <DrawerBackdrop className="fm-nav-shade" />
      <DrawerContent className="fm-panel fm-nav-box fm-nav-edge">
        {vertical && <div aria-hidden className="fm-nav-grip" />}
        <div className="fm-nav-top">
          <DrawerTitle className="fm-nav-title">
            <span className="fm-nav-light" />
            {title}
          </DrawerTitle>
          <DrawerClose className="fm-key" aria-label="Close">
            <X size={14} aria-hidden />
          </DrawerClose>
        </div>
        {description && <DrawerDescription className="fm-nav-caption">{description}</DrawerDescription>}
        <div className="fm-nav-scroll">{children}</div>
        <DrawerClose className="fm-key fm-primary" value="confirm" action={onAction}>
          {actionLabel ?? 'Done'}
        </DrawerClose>
      </DrawerContent>
    </Root>
  )
}
