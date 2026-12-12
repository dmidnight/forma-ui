'use client'

import { Slider, SliderControl, SliderThumb, SliderTrack } from '@ui-sdk/react/slider'
import { type RangeProps, controlClass, fraction } from './_state'
import { linearSlider } from './models/linear-slider'
import { Stage } from './stage'
import './controls.css'

export type LinearSliderProps = RangeProps

export function LinearSlider({
  label,
  accent,
  motion,
  className,
  min = 0,
  max = 100,
  step = 1,
  ...props
}: LinearSliderProps) {
  return (
    <Slider<number>
      {...props}
      aria-label={label}
      dir="ltr"
      className={controlClass('linear-slider', className)}
      min={min}
      max={max}
      step={step}
    >
      {({ value }) => (
        <>
          <Stage model={linearSlider} value={fraction(value, min, max)} accent={accent} motion={motion} />
          <SliderControl className="fm-slider-zone">
            <SliderTrack className="fm-slider-track">
              <SliderThumb aria-label={label} className="fm-slider-thumb" />
            </SliderTrack>
          </SliderControl>
        </>
      )}
    </Slider>
  )
}
