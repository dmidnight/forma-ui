'use client'

import { useState } from 'react'
import { Button } from '@ui-sdk/react/button'
import { Toggle } from '@ui-sdk/react/toggle'
import { PanelLeft } from 'lucide-react'
import { type NavList, navClass } from './_navigation'
import './navigation.css'

export type SidebarProps = NavList & {
  value?: string
  defaultValue?: string
  defaultCollapsed?: boolean
}

export function Sidebar({
  label,
  items,
  className,
  onSelect,
  value,
  defaultValue,
  defaultCollapsed,
}: SidebarProps) {
  const [selected, setSelected] = useState(defaultValue ?? items[0]?.value)
  const [collapsed, setCollapsed] = useState(defaultCollapsed ?? false)
  return (
    <nav
      className={navClass('fm-panel fm-nav-sidebar', className)}
      aria-label={label}
      data-rail={collapsed || undefined}
    >
      <Toggle
        className="fm-nav-item"
        aria-label={'Collapse ' + label}
        pressed={collapsed}
        onPressedChange={setCollapsed}
      >
        <PanelLeft size={16} aria-hidden />
        <span>{label}</span>
      </Toggle>
      {items.map((item, index) => (
        <Button
          key={item.value}
          className="fm-nav-item"
          title={item.label}
          aria-label={item.label}
          aria-current={(value ?? selected) === item.value ? 'page' : undefined}
          render={item.href ? <a href={item.href} /> : undefined}
          disabled={item.disabled}
          onClick={() => {
            setSelected(item.value)
            onSelect?.(item.value)
          }}
        >
          {item.icon ?? <b aria-hidden>{index + 1}</b>}
          <span>{item.label}</span>
        </Button>
      ))}
    </nav>
  )
}
