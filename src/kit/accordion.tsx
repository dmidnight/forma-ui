'use client'

import {
  Accordion as Root,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from '@ui-sdk/react/accordion'
import { Plus } from 'lucide-react'
import { navClass, type NavProps, type PanelItem } from './_navigation'
import './navigation.css'

export type AccordionProps = NavProps & {
  items: readonly PanelItem[]
  value?: string[]
  defaultValue?: string[]
  multiple?: boolean
  onValueChange?: (value: string[]) => void
}

export function Accordion({ label, items, className, ...props }: AccordionProps) {
  return (
    <Root {...props} aria-label={label} className={navClass('fm-panel fm-fold', className)}>
      {items.map(({ label, icon, value, disabled, content }) => (
        <AccordionItem key={value} value={value} disabled={disabled}>
          <AccordionHeader className="fm-fold-header">
            <AccordionTrigger className="fm-fold-key">
              {icon}
              {label}
              <Plus size={15} aria-hidden className="fm-fold-plus" />
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel className="fm-fold-panel">
            <div className="fm-fold-body">{content}</div>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Root>
  )
}
