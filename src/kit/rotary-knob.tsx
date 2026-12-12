'use client'

import { useRef, useState, type PointerEvent } from 'react'
import { createSliderController, Slider, SliderControl, SliderThumb, SliderTrack } from '@ui-sdk/react/slider'
import { type RangeProps, controlClass, fraction } from './_state'
import { rotaryKnob } from './models/rotary-knob'
import { Stage } from './stage'
import './controls.css'

export type RotaryKnobProps = RangeProps

type Drag = { id: number; x: number; y: number; start: number; moved: boolean }

export function RotaryKnob({
  label,
  accent,
  motion,
  className,
  min = 0,
  max = 100,
  step = 1,
  ...props
}: RotaryKnobProps) {
  const [controller] = useState(() => createSliderController<number>())
  const drag = useRef<Drag | null>(null)

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    event.preventDefault()
    if (drag.current || event.button !== 0 || event.currentTarget.hasAttribute('data-disabled')) return
    event.currentTarget.setPointerCapture(event.pointerId)
    controller.focus()
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      start: controller.getValue(),
      moved: false,
    }
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const origin = drag.current
    if (!origin || origin.id !== event.pointerId) return
    const dy = origin.y - event.clientY
    if (!origin.moved && Math.abs(dy) < 3) return
    origin.moved = true
    const amount = dy / event.currentTarget.getBoundingClientRect().height
    controller.setValue(origin.start + amount * (max - min), { reason: 'drag', event: event.nativeEvent })
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const origin = drag.current
    if (!origin || origin.id !== event.pointerId) return
    drag.current = null
    if (origin.moved) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - box.left - box.width / 2
    const y = box.top + box.height / 2 - event.clientY
    if (Math.hypot(x, y) < box.width * 0.08) return
    const position = 0.5 + Math.atan2(x, y) / (1.5 * Math.PI)
    controller.setValue(min + position * (max - min), { reason: 'track-press', event: event.nativeEvent })
  }

  return (
    <Slider<number>
      {...props}
      controller={controller}
      className={controlClass('rotary-knob', className)}
      aria-label={label}
      min={min}
      max={max}
      step={step}
      orientation="vertical"
    >
      {({ value }) => (
        <>
          <Stage model={rotaryKnob} value={fraction(value, min, max)} accent={accent} motion={motion} />
          <SliderControl
            className="fm-slider-zone"
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onLostPointerCapture={() => {
              drag.current = null
            }}
            onKeyDown={(event) => {
              if (drag.current && event.key === 'Escape') {
                controller.setValue(drag.current.start)
                drag.current = null
              }
            }}
          >
            <SliderTrack className="fm-slider-track">
              <SliderThumb aria-label={label} className="fm-slider-thumb" />
            </SliderTrack>
          </SliderControl>
        </>
      )}
    </Slider>
  )
}
