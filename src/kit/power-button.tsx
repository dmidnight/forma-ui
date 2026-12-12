'use client'

import { Toggle } from '@ui-sdk/react/toggle'
import { type BinaryProps, controlClass } from './_state'
import { powerButton } from './models/power-button'
import { Stage } from './stage'
import './controls.css'

export type PowerButtonProps = BinaryProps

export function PowerButton({
  label,
  accent,
  motion,
  className,
  checked,
  defaultChecked,
  onCheckedChange,
  disabled,
}: PowerButtonProps) {
  return (
    <Toggle
      aria-label={label}
      className={controlClass('power-button', className)}
      pressed={checked}
      defaultPressed={defaultChecked}
      onPressedChange={onCheckedChange}
      disabled={disabled}
    >
      {({ pressed }) => (
        <Stage model={powerButton} value={Number(pressed === true)} accent={accent} motion={motion} />
      )}
    </Toggle>
  )
}
