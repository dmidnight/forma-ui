'use client'

import { Menu, MenuTrigger } from '@ui-sdk/react/menu'
import { Menubar as Root } from '@ui-sdk/react/menubar'
import { type NavGroups, navClass } from './_navigation'
import { MenuItems } from './_navigation-menu'
import './navigation.css'

export type MenubarProps = NavGroups

export function Menubar({ label, className, items, onSelect }: MenubarProps) {
  return (
    <Root className={navClass('fm-panel fm-nav-bar', className)} aria-label={label}>
      {items.map((group) => (
        <Menu key={group.label} onAction={onSelect}>
          <MenuTrigger className="fm-nav-tab">{group.label}</MenuTrigger>
          <MenuItems items={group.items} />
        </Menu>
      ))}
    </Root>
  )
}
