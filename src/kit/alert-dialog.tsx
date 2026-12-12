'use client'

import {
  AlertDialog as Root,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@ui-sdk/react/alert-dialog'
import { TriangleAlert } from 'lucide-react'
import { type OverlayProps, navClass } from './_navigation'
import './navigation.css'

export type AlertDialogProps = OverlayProps

export function AlertDialog({
  label,
  title,
  className,
  description,
  children,
  actionLabel,
  onAction,
  ...props
}: AlertDialogProps) {
  return (
    <Root {...props}>
      <AlertDialogTrigger className={navClass('fm-key fm-nav-key', className)}>
        <TriangleAlert size={16} aria-hidden />
        {label}
      </AlertDialogTrigger>
      <AlertDialogBackdrop className="fm-nav-shade" />
      <AlertDialogContent className="fm-panel fm-nav-box fm-nav-center">
        <AlertDialogTitle className="fm-nav-title">
          <TriangleAlert size={20} aria-hidden />
          {title}
        </AlertDialogTitle>
        {description && (
          <AlertDialogDescription className="fm-nav-caption">{description}</AlertDialogDescription>
        )}
        {children}
        <div className="fm-nav-foot">
          {(actionLabel || onAction) && <AlertDialogClose className="fm-key">Cancel</AlertDialogClose>}
          <AlertDialogClose
            className="fm-key fm-primary"
            value="confirm"
            action={onAction}
            data-agent-confirm={title}
          >
            {actionLabel ?? 'Done'}
          </AlertDialogClose>
        </div>
      </AlertDialogContent>
    </Root>
  )
}
