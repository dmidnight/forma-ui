'use client'

import {
  NavigationMenu as Root,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@ui-sdk/react/navigation-menu'
import { ChevronDown } from 'lucide-react'
import { navClass, type NavGroups } from './_navigation'
import './navigation.css'

export type NavigationMenuProps = NavGroups

export function NavigationMenu({ label, className, items, onSelect }: NavigationMenuProps) {
  return (
    <Root className={navClass('fm-nav-links', className)} aria-label={label}>
      <NavigationMenuList className="fm-panel fm-nav-bar">
        {items.map((group) => (
          <NavigationMenuItem key={group.label} value={group.label}>
            <NavigationMenuTrigger className="fm-nav-tab">
              {group.label}
              <ChevronDown size={14} aria-hidden className="fm-fold-arrow" />
            </NavigationMenuTrigger>
            <NavigationMenuContent className="fm-panel fm-nav-pop fm-nav-list" sideOffset={10}>
              {group.items.map((item) => (
                <NavigationMenuLink
                  key={item.value}
                  href={item.href}
                  className="fm-nav-item"
                  render={item.href ? undefined : <button type="button" />}
                  aria-disabled={item.disabled}
                  onClick={(event) => {
                    if (item.disabled) event.preventDefault()
                    else onSelect?.(item.value)
                  }}
                >
                  {item.icon}
                  {item.label}
                </NavigationMenuLink>
              ))}
            </NavigationMenuContent>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </Root>
  )
}
