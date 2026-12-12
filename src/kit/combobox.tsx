'use client'

import { useState } from 'react'
import {
  Combobox as Root,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxTrigger,
} from '@ui-sdk/react/combobox'
import { Check, ChevronsUpDown, Search } from 'lucide-react'
import type { ListProps } from './_forms'
import './forms.css'

export type ComboboxProps = ListProps

export function Combobox({
  label,
  options,
  placeholder = 'Search…',
  onValueChange,
  className = '',
  ...props
}: ComboboxProps) {
  const [anchor, setAnchor] = useState<HTMLDivElement | null>(null)
  return (
    <Root<string> {...props} items={[...options]} onValueChange={(value) => onValueChange?.(value ?? '')}>
      <div className={`fm-entry fm-well ${className}`} ref={setAnchor}>
        <Search aria-hidden size={16} />
        <ComboboxInput aria-label={label} className="fm-entry-control" placeholder={placeholder} />
        <ComboboxTrigger aria-label={`Show ${label}`} className="fm-entry-icon">
          <ChevronsUpDown size={16} aria-hidden />
        </ComboboxTrigger>
      </div>
      <ComboboxContent anchor={anchor} sideOffset={7} className="fm-picker-menu fm-panel">
        <ComboboxEmpty className="fm-picker-empty">No matches</ComboboxEmpty>
        <ComboboxList>
          {options.map((option) => (
            <ComboboxItem className="fm-menu-choice" key={option} value={option} label={option}>
              {option}
              <ComboboxItemIndicator>
                <Check size={15} aria-hidden />
              </ComboboxItemIndicator>
            </ComboboxItem>
          ))}
        </ComboboxList>
      </ComboboxContent>
    </Root>
  )
}
