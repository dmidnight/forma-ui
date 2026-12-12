'use client'

import { Command as Root, CommandInput, CommandItem, CommandList } from '@ui-sdk/react/command'
import { CornerDownLeft, Search } from 'lucide-react'
import { type NavList, navClass } from './_navigation'
import './navigation.css'

export type CommandProps = NavList & { placeholder?: string }

export function Command({
  label,
  items,
  onSelect,
  className,
  placeholder = 'Find a command…',
}: CommandProps) {
  return (
    <Root className={navClass('fm-panel fm-nav-command', className)} onAction={onSelect} aria-label={label}>
      <div className="fm-well fm-nav-search">
        <Search size={15} aria-hidden />
        <CommandInput placeholder={placeholder} aria-label={label} />
      </div>
      <CommandList className="fm-nav-list">
        {items.map(({ value, label, icon, disabled }) => (
          <CommandItem key={value} className="fm-nav-item" value={value} label={label} disabled={disabled}>
            {icon}
            <span>{label}</span>
            <CornerDownLeft className="fm-nav-return" size={14} aria-hidden />
          </CommandItem>
        ))}
      </CommandList>
      {/* The SDK announces result counts outside the command. An embedded live
          region would keep the command operable behind a modal dialog. */}
      <div className="fm-nav-empty" aria-hidden>
        No matching commands
      </div>
    </Root>
  )
}
