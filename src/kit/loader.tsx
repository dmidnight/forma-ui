'use client'

import { Progress } from '@ui-sdk/react/progress'
import { type DisplayProps, controlClass } from './_state'
import { loader } from './models/loader'
import { Stage } from './stage'
import './controls.css'

export type LoaderProps = DisplayProps

export function Loader({ label, accent, motion, className }: LoaderProps) {
  return (
    <Progress aria-label={label} value={null} className={controlClass('loader', className)}>
      <Stage model={loader} value={0} accent={accent} motion={motion} />
    </Progress>
  )
}
