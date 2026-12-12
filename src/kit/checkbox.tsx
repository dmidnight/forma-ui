'use client'

import { Checkbox as Box } from '@ui-sdk/react/checkbox'
import { type BinaryProps, controlClass } from './_state'
import { checkbox } from './models/checkbox'
import { Stage } from './stage'
import './controls.css'

export type CheckboxProps = BinaryProps & { name?: string }

export function Checkbox({ label, accent, motion, className, onCheckedChange, ...props }: CheckboxProps) {
  return (
    <Box
      {...props}
      className={controlClass('checkbox', className)}
      aria-label={label}
      onCheckedChange={(checked) => onCheckedChange?.(checked === true)}
    >
      {({ checked }) => <Stage model={checkbox} value={Number(checked)} accent={accent} motion={motion} />}
    </Box>
  )
}
