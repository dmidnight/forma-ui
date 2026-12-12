'use client'

import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { Button } from '@ui-sdk/react/button'
import {
  Toast as Notification,
  ToastRegion,
  ToastClose,
  ToastTitle,
  ToastDescription,
  ToastProgress,
  createToaster,
} from '@ui-sdk/react/toast'
import { Bell, CircleCheck, X } from 'lucide-react'
import { navClass, type NavProps } from './_navigation'
import './navigation.css'

export type ToastProps = NavProps & { title: string; description?: string; duration?: number }

export function Toast({ label, title, description, duration = 4000, className }: ToastProps) {
  const [notify] = useState(() => createToaster())
  const [placed, setPlaced] = useState(false)
  useEffect(
    () => () => {
      notify.dismiss()
    },
    [notify],
  )
  return (
    <>
      <Button
        className={navClass('fm-key fm-nav-key', className)}
        onClick={() => {
          // Place the region after any enclosing native dialog has entered
          // the browser's top layer, before dispatching the first toast.
          if (!placed) flushSync(() => setPlaced(true))
          notify(title, { description, duration })
        }}
      >
        <Bell size={16} aria-hidden />
        {label}
      </Button>
      {placed && (
        <ToastRegion className="fm-nav-region" toaster={notify} side="bottom" align="end">
          {() => (
            <Notification className="fm-panel fm-nav-toast">
              <CircleCheck size={18} aria-hidden />
              <div>
                <ToastTitle className="fm-nav-title" />
                <ToastDescription className="fm-nav-caption" />
              </div>
              <ToastClose className="fm-key" aria-label="Dismiss">
                <X size={14} aria-hidden />
              </ToastClose>
              <ToastProgress className="fm-nav-timer" />
            </Notification>
          )}
        </ToastRegion>
      )}
    </>
  )
}
