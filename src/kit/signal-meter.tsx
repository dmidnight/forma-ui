'use client'

import { Meter } from '@ui-sdk/react/meter'
import { type DisplayProps, controlClass, fraction } from './_state'
import { signalMeter } from './models/signal-meter'
import { Stage } from './stage'
import './controls.css'

export type SignalMeterProps = DisplayProps & { value: number }

export function SignalMeter({ label, value, accent, motion, className }: SignalMeterProps) {
  return (
    <Meter aria-label={label} value={value} className={controlClass('signal-meter', className)}>
      <Stage model={signalMeter} value={fraction(value, 0, 100)} accent={accent} motion={motion} />
    </Meter>
  )
}
