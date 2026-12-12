'use client'

import { useState } from 'react'
import { Button } from '@ui-sdk/react/button'
import { type ControlProps, controlClass } from './_state'
import { pushButton } from './models/push-button'
import { Stage } from './stage'
import './controls.css'

export type PushButtonProps = ControlProps & {
  onClick?: () => unknown
  legend?: string
  type?: 'button' | 'submit' | 'reset'
}

export function PushButton({ label, legend, accent, motion, className, onClick, ...props }: PushButtonProps) {
  const [presses, setPresses] = useState(0)
  return (
    <Button
      {...props}
      aria-label={label}
      className={controlClass('push-button', className)}
      onClick={() => {
        setPresses((count) => count + 1)
        return onClick?.()
      }}
    >
      <Stage model={pushButton} labels={[legend ?? '']} value={presses} accent={accent} motion={motion} />
    </Button>
  )
}
