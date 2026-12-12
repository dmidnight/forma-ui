'use client'
import { useState } from 'react'
import './layout.css'

type Point = { label: string; value: number }
export function Chart({
  label,
  data,
  unit = '',
  className = '',
}: {
  label: string
  data: Point[]
  unit?: string
  className?: string
}) {
  const [active, setActive] = useState<number>()
  const max = Math.max(1, ...data.map((d) => d.value))
  return (
    <figure className={'fm-chart ' + className} aria-label={label} onMouseLeave={() => setActive(undefined)}>
      {data.map(({ label: tick, value }, i) => (
        <div
          key={i}
          className="fm-bar"
          tabIndex={0}
          aria-label={tick + ' ' + value + unit}
          onPointerEnter={() => setActive(i)}
          onFocus={() => setActive(i)}
          onBlur={() => setActive(undefined)}
        >
          <div className="fm-column">
            <div
              data-highlight={active === undefined ? value === max : i === active}
              style={{ height: Math.max(1, (Math.max(0, value) / max) * 94) + '%' }}
            >
              {active === i && (
                <output>
                  {value}
                  {unit}
                </output>
              )}
            </div>
          </div>
          <span>{tick}</span>
        </div>
      ))}
    </figure>
  )
}
