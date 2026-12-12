import type { ReactNode } from 'react'

export type NavProps = { label: string; className?: string }
export type NavItem = {
  label: string
  value: string
  icon?: ReactNode
  href?: string
  disabled?: boolean
}
export type NavList = NavProps & {
  items: readonly NavItem[]
  onSelect?: (value: string) => void
}
export type NavGroups = Omit<NavList, 'items'> & {
  items: readonly { label: string; items: readonly NavItem[] }[]
}
export type PanelItem = NavItem & { content: ReactNode }
export type OpenProps = NavProps & {
  children?: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}
export type OverlayProps = OpenProps & {
  title: string
  description?: string
  actionLabel?: string
  onAction?: () => unknown
}

export function navClass(classes: string, className?: string) {
  return className ? classes + ' ' + className : classes
}
