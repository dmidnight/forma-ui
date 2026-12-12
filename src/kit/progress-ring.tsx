'use client'

import { Progress } from '@ui-sdk/react/progress'
import { type DisplayProps, controlClass, fraction } from './_state'
import { progressRing } from './models/progress-ring'
import { Stage } from './stage'
import './controls.css'

export type ProgressRingProps = DisplayProps & { value: number }

export function ProgressRing({ label, value, accent, motion, className }: ProgressRingProps) {
  return (
    <Progress aria-label={label} value={value} className={controlClass('progress-ring', className)}>
      <Stage model={progressRing} value={fraction(value, 0, 100)} accent={accent} motion={motion} />
    </Progress>
  )
}
