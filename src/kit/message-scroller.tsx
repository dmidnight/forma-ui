'use client'

import type { ReactNode } from 'react'
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollToEnd,
  ScrollAreaViewport,
} from '@ui-sdk/react/scroll-area'
import { ArrowDown } from 'lucide-react'
import './display.css'

export type MessageScrollerProps = {
  children: ReactNode
  label?: string
  height?: number
  className?: string
}

export function MessageScroller({
  children,
  label = 'Conversation',
  height = 200,
  className = '',
}: MessageScrollerProps) {
  return (
    <ScrollArea stickToEnd className={`fm-well fm-d-feed ${className}`} style={{ height }}>
      <ScrollAreaViewport tabIndex={0} role="log" aria-label={label} className="fm-d-viewport">
        <ScrollAreaContent>{children}</ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollToEnd aria-label={`Jump to latest in ${label}`} className="fm-key fm-d-jump">
        <ArrowDown size={16} aria-hidden="true" />
      </ScrollAreaScrollToEnd>
    </ScrollArea>
  )
}
