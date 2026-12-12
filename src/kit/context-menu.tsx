'use client'

import { Menu, MenuContextTrigger, MenuTrigger } from '@ui-sdk/react/menu'
import { Ellipsis, MousePointer2 } from 'lucide-react'
import { type NavList, navClass } from './_navigation'
import { MenuItems } from './_navigation-menu'
import './navigation.css'

export type ContextMenuProps = NavList

export function ContextMenu({ label, className, items, onSelect }: ContextMenuProps) {
  return (
    <Menu onAction={onSelect}>
      <MenuContextTrigger
        className={navClass('fm-well fm-nav-context', className)}
        tabIndex={0}
        aria-label={label}
      >
        <MousePointer2 size={21} aria-hidden />
        {label}
        <MenuTrigger className="fm-key" aria-label={label}>
          <Ellipsis size={17} aria-hidden />
        </MenuTrigger>
      </MenuContextTrigger>
      <MenuItems items={items} />
    </Menu>
  )
}
