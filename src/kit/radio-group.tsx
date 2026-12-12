'use client'

import { RadioGroup as Group, Radio } from '@ui-sdk/react/radio'
import { type ChoiceProps, controlClass } from './_state'
import { radioGroup } from './models/radio-group'
import { Stage } from './stage'
import './controls.css'

export type RadioGroupProps = ChoiceProps

export function RadioGroup({
  label,
  accent,
  motion,
  className,
  options,
  defaultValue = options[0],
  onValueChange,
  ...props
}: RadioGroupProps) {
  return (
    <Group
      {...props}
      dir="ltr"
      aria-label={label}
      className={controlClass('radio-group', className)}
      defaultValue={defaultValue}
      onValueChange={(value) => {
        if (value !== null) onValueChange?.(value)
      }}
    >
      {({ value }) => (
        <>
          <Stage
            model={radioGroup}
            labels={options}
            value={options.indexOf(value ?? options[0])}
            accent={accent}
            motion={motion}
          />
          {options.map((option) => (
            <Radio key={option} value={option} aria-label={option} className="fm-option" />
          ))}
        </>
      )}
    </Group>
  )
}
