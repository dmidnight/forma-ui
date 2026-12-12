'use client'

import { SegmentedControl as Group, SegmentedControlItem } from '@ui-sdk/react/segmented-control'
import { type ChoiceProps, controlClass } from './_state'
import { segmentedControl } from './models/segmented-control'
import { Stage } from './stage'
import './controls.css'

export type SegmentedControlProps = ChoiceProps

export function SegmentedControl({
  label,
  accent,
  motion,
  className,
  options,
  defaultValue = options[0],
  onValueChange,
  ...props
}: SegmentedControlProps) {
  return (
    <Group
      {...props}
      dir="ltr"
      aria-label={label}
      className={controlClass('segmented-control', className)}
      defaultValue={defaultValue}
      onValueChange={(value) => {
        if (value !== null) onValueChange?.(value)
      }}
    >
      {({ value }) => (
        <>
          <Stage
            model={segmentedControl}
            labels={options}
            value={options.indexOf(value ?? options[0])}
            accent={accent}
            motion={motion}
          />
          {options.map((option) => (
            <SegmentedControlItem key={option} value={option} aria-label={option} className="fm-option" />
          ))}
        </>
      )}
    </Group>
  )
}
