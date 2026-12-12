'use client'

import { MenuContent, MenuItem } from '@ui-sdk/react/menu'
import { ArrowUpRight } from 'lucide-react'
import type { NavList } from './_navigation'

export function MenuItems({ items }: Pick<NavList, 'items'>) {
  return (
    <MenuContent className="fm-panel fm-nav-pop fm-nav-list" sideOffset={9}>
      {items.map(({ value, label, disabled, icon, href }) => (
        <MenuItem
          className="fm-nav-item"
          key={value}
          value={value}
          disabled={disabled}
          render={href ? <a href={href} /> : undefined}
        >
          {icon}
          {label}
          {href && <ArrowUpRight size={14} aria-hidden />}
        </MenuItem>
      ))}
    </MenuContent>
  )
}
