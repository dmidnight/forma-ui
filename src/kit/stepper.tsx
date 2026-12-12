'use client'

import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from '@ui-sdk/react/number-input'
import { type RangeProps, controlClass } from './_state'
import { stepper } from './models/stepper'
import { Stage } from './stage'
import './controls.css'

export type StepperProps = RangeProps

export function Stepper({
  label,
  accent,
  motion,
  className,
  min = 0,
  max = 99,
  step = 1,
  defaultValue = min,
  onValueChange,
  ...props
}: StepperProps) {
  return (
    <NumberInput
      {...props}
      aria-label={label}
      dir="ltr"
      className={controlClass('stepper', className)}
      defaultValue={defaultValue}
      min={min}
      max={max}
      step={step}
      smallStep={step}
      onValueChange={(value) => {
        if (value !== null) onValueChange?.(value)
      }}
    >
      {({ value }) => (
        <>
          <Stage model={stepper} value={value ?? min} accent={accent} motion={motion} />
          <NumberInputGroup className="fm-stepper-group">
            <NumberInputDecrement aria-label={`Decrease ${label}`} className="fm-option" />
            <NumberInputControl aria-label={label} className="fm-number" />
            <NumberInputIncrement aria-label={`Increase ${label}`} className="fm-option" />
          </NumberInputGroup>
        </>
      )}
    </NumberInput>
  )
}
