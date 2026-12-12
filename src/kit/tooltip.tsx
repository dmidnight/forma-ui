'use client'

import { Tooltip as Root, TooltipTrigger, TooltipContent } from '@ui-sdk/react/tooltip'
import { CircleHelp } from 'lucide-react'
import { type OpenProps, navClass } from './_navigation'
import './navigation.css'

export type TooltipProps = OpenProps

export function Tooltip({ label, className, children, ...props }: TooltipProps) {
  return (
    <Root delay={250} toggleable {...props}>
      <TooltipTrigger className={navClass('fm-key fm-nav-key', className)}>
        <CircleHelp size={17} aria-hidden />
        {label}
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={10} className="fm-panel fm-nav-pop fm-nav-tip">
        {children}
      </TooltipContent>
    </Root>
  )
}
