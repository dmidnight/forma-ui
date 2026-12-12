'use client'

import { ToggleGroup as Group, Toggle, type ToggleGroupOptions } from '@ui-sdk/react/toggle'
import './forms.css'

export type ToggleGroupProps = ToggleGroupOptions<string> & {
  label: string
  options: readonly string[]
  className?: string
}

export function ToggleGroup({ label, options, className = '', ...props }: ToggleGroupProps) {
  return (
    <Group {...props} aria-label={label} className={`fm-action-strip fm-well ${className}`}>
      {options.map((option) => (
        <Toggle key={option} className="fm-key fm-strip-key" value={option} aria-label={option}>
          {option}
        </Toggle>
      ))}
    </Group>
  )
}
