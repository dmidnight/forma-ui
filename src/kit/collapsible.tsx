'use client'

import { Collapsible as Root, CollapsiblePanel, CollapsibleTrigger } from '@ui-sdk/react/collapsible'
import { ChevronDown } from 'lucide-react'
import { navClass, type OpenProps } from './_navigation'
import './navigation.css'

export type CollapsibleProps = OpenProps

export function Collapsible({ label, children, className, ...props }: CollapsibleProps) {
  return (
    <Root {...props} aria-label={label} className={navClass('fm-panel fm-fold', className)}>
      <CollapsibleTrigger className="fm-fold-key">
        <span className="fm-nav-light" />
        {label}
        <ChevronDown size={16} className="fm-fold-arrow" aria-hidden />
      </CollapsibleTrigger>
      <CollapsiblePanel className="fm-fold-panel">
        <div className="fm-fold-body">{children}</div>
      </CollapsiblePanel>
    </Root>
  )
}
