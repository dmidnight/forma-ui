'use client'

import {
  Slider as Root,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
  type SliderOptions,
} from '@ui-sdk/react/slider'
import './forms.css'

export type SliderProps = Omit<SliderOptions<number>, 'orientation' | 'thumbAlignment'> & {
  label: string
  displayLabel?: string
  className?: string
}

export function Slider({ label, displayLabel = label, className = '', ...props }: SliderProps) {
  return (
    <Root<number> {...props} aria-label={label} className={`fm-fader fm-panel ${className}`}>
      <div className="fm-fader-header">
        <span>{displayLabel}</span>
        <SliderValue className="fm-fader-value" />
      </div>
      <SliderControl className="fm-fader-zone">
        <SliderTrack className="fm-fader-track">
          <SliderIndicator className="fm-fader-level" />
          <SliderThumb aria-label={label} className="fm-fader-thumb" />
        </SliderTrack>
      </SliderControl>
    </Root>
  )
}
