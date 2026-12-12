'use client'

import {
  Dialog as Root,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@ui-sdk/react/dialog'
import { PanelsTopLeft } from 'lucide-react'
import { type OverlayProps, navClass } from './_navigation'
import './navigation.css'

export type DialogProps = OverlayProps

export function Dialog({
  label,
  title,
  className,
  description,
  children,
  actionLabel,
  onAction,
  ...props
}: DialogProps) {
  return (
    <Root {...props}>
      <DialogTrigger className={navClass('fm-key fm-primary fm-nav-key', className)}>
        <PanelsTopLeft size={16} aria-hidden />
        {label}
      </DialogTrigger>
      <DialogBackdrop className="fm-nav-shade" />
      <DialogContent className="fm-panel fm-nav-box fm-nav-center">
        <DialogTitle className="fm-nav-title">
          <PanelsTopLeft size={20} aria-hidden />
          {title}
        </DialogTitle>
        {description && <DialogDescription className="fm-nav-caption">{description}</DialogDescription>}
        {children}
        <div className="fm-nav-foot">
          {(actionLabel || onAction) && <DialogClose className="fm-key">Cancel</DialogClose>}
          <DialogClose className="fm-key fm-primary" value="confirm" action={onAction}>
            {actionLabel ?? 'Done'}
          </DialogClose>
        </div>
      </DialogContent>
    </Root>
  )
}
