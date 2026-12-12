'use client'

import { Switch } from '@ui-sdk/react/switch'
import { type BinaryProps, controlClass } from './_state'
import { toggleSwitch } from './models/toggle-switch'
import { Stage } from './stage'
import './controls.css'

export type ToggleSwitchProps = BinaryProps & { name?: string }

export function ToggleSwitch({ label, accent, motion, className, ...props }: ToggleSwitchProps) {
  return (
    <Switch {...props} aria-label={label} className={controlClass('toggle-switch', className)}>
      {({ checked }) => (
        <Stage model={toggleSwitch} value={Number(checked)} accent={accent} motion={motion} />
      )}
    </Switch>
  )
}
