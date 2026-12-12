'use client'

import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from '@ui-sdk/react/collapsible'
import { Check, ChevronDown, Workflow } from 'lucide-react'
import './display.css'

export type TraceProps = {
  title: string
  steps: readonly string[]
  defaultOpen?: boolean
  className?: string
}

export function Trace({ title, steps, defaultOpen, className = '' }: TraceProps) {
  return (
    <Collapsible defaultOpen={defaultOpen} className={`fm-panel fm-d-trace ${className}`}>
      <CollapsibleTrigger aria-label={title}>
        <Workflow size={17} aria-hidden="true" />
        {title}
        <ChevronDown size={15} aria-hidden="true" />
      </CollapsibleTrigger>
      <CollapsiblePanel>
        <ol>
          {steps.map((step, index) => (
            <li key={index}>
              <Check size={14} aria-hidden="true" />
              {step}
            </li>
          ))}
        </ol>
      </CollapsiblePanel>
    </Collapsible>
  )
}
