'use client'

import { Tabs as Root, TabsList, TabsPanel, TabsTab, TabsIndicator } from '@ui-sdk/react/tabs'
import { navClass, type NavProps, type PanelItem } from './_navigation'
import './navigation.css'

export type TabsProps = NavProps & {
  items: readonly PanelItem[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

export function Tabs({ label, className, items, onValueChange, ...props }: TabsProps) {
  return (
    <Root
      {...props}
      onValueChange={(value) => {
        if (value !== null) onValueChange?.(value)
      }}
      aria-label={label}
      className={navClass('fm-nav-tabs', className)}
    >
      <TabsList aria-label={label} className="fm-well fm-nav-strip">
        <TabsIndicator className="fm-nav-cursor" />
        {items.map(({ value, icon, label, disabled }) => (
          <TabsTab key={value} value={value} disabled={disabled} className="fm-nav-tab">
            {icon}
            {label}
          </TabsTab>
        ))}
      </TabsList>
      <div className="fm-nav-pages">
        {items.map(({ value, content }) => (
          <TabsPanel key={value} value={value} className="fm-nav-page">
            {content}
          </TabsPanel>
        ))}
      </div>
    </Root>
  )
}
