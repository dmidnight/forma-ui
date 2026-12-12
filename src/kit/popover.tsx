'use client'

import {
  Popover as Root,
  PopoverTrigger,
  PopoverContent,
  PopoverClose,
  PopoverTitle,
} from '@ui-sdk/react/popover'
import { SlidersHorizontal, X } from 'lucide-react'
import { type OpenProps, navClass } from './_navigation'
import './navigation.css'

export type PopoverProps = OpenProps & { title?: string }

export function Popover({ label, title, className, children, ...props }: PopoverProps) {
  return (
    <Root {...props}>
      <PopoverTrigger className={navClass('fm-key fm-nav-key', className)}>
        <SlidersHorizontal size={15} aria-hidden />
        {label}
      </PopoverTrigger>
      <PopoverContent sideOffset={10} className="fm-panel fm-nav-pop fm-nav-card">
        <div className="fm-nav-top">
          <PopoverTitle className="fm-nav-title">{title ?? label}</PopoverTitle>
          <PopoverClose aria-label="Close" className="fm-key">
            <X size={14} aria-hidden />
          </PopoverClose>
        </div>
        {children}
      </PopoverContent>
    </Root>
  )
}
