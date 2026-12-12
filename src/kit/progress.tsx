'use client'

import {
  Progress as Root,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from '@ui-sdk/react/progress'
import './display.css'

export type ProgressProps = { label: string; value: number | null; className?: string }

export function Progress({ label, value, className = '' }: ProgressProps) {
  return (
    <Root className={`fm-d-progress ${className}`} value={value}>
      <ProgressLabel>{label}</ProgressLabel>
      <ProgressValue />
      <ProgressTrack className="fm-d-track">
        <ProgressIndicator />
      </ProgressTrack>
    </Root>
  )
}
