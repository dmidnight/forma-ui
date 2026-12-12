'use client'
import type { ReactNode } from 'react'
import {
  ScrollArea as Area,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from '@ui-sdk/react/scroll-area'
import './layout.css'

export function ScrollArea({
  label,
  children,
  height = 167,
}: {
  label: string
  children: ReactNode
  height?: number
}) {
  return (
    <Area className="fm-scroll fm-well" type="always" style={{ height }}>
      <ScrollAreaViewport role="region" aria-label={label} tabIndex={0}>
        <ScrollAreaContent>{children}</ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar>
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
    </Area>
  )
}
