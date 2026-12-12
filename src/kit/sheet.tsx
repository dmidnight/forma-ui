'use client'

import { EdgePanel } from './_navigation-edge'
import type { OverlayProps } from './_navigation'
import './navigation.css'

export type SheetProps = OverlayProps & { side?: 'left' | 'right' }

export function Sheet({ side = 'right', ...props }: SheetProps) {
  return <EdgePanel side={side} {...props} />
}
