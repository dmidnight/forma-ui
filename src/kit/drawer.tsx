'use client'

import { EdgePanel } from './_navigation-edge'
import type { OverlayProps } from './_navigation'
import './navigation.css'

export type DrawerProps = OverlayProps & { side?: 'top' | 'bottom' }

export function Drawer({ side = 'bottom', ...props }: DrawerProps) {
  return <EdgePanel side={side} {...props} />
}
