'use client'

import { Menu, MenuTrigger } from '@ui-sdk/react/menu'
import { ChevronDown } from 'lucide-react'
import { type NavList, navClass } from './_navigation'
import { MenuItems } from './_navigation-menu'
import './navigation.css'

export type DropdownMenuProps = NavList

export function DropdownMenu({ label, className, items, onSelect }: DropdownMenuProps) {
  return (
    <Menu onAction={onSelect}>
      <MenuTrigger className={navClass('fm-key fm-nav-key', className)}>
        {label}
        <ChevronDown size={15} className="fm-fold-arrow" aria-hidden />
      </MenuTrigger>
      <MenuItems items={items} />
    </Menu>
  )
}
