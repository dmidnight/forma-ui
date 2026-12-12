'use client'

import { useId, useMemo, useRef, useState, useLayoutEffect, type CSSProperties } from 'react'
import { ArrowDownRight, ArrowUpRight, CalendarDays, Download, Minus, Plus, RotateCcw } from 'lucide-react'
import { BitcoinCoin } from './_bitcoin'
import { btcStart, btcCloses, btcSource, btcSourceUrl } from './_btc-usd'
import { simulateDCA, dailyCsv, dayMs, type DailyValue, type Strategy } from './_dca'
import { Button } from './button'
import { RotaryKnob } from './rotary-knob'
import './_dashboard.css'
import './_investing.css'

const money = (v: number, cents = 0) =>
  v.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: cents,
    maximumFractionDigits: cents,
  })
const dateLabel = (s: string) =>
  new Date(s).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
const periods = ['3M', '1Y', '2Y', '3Y'] as const
type Period = (typeof periods)[number]
const starting: Strategy = { amount: 100, initial: 500, interval: 7 }
const dates = btcCloses.map((_, i) => new Date(Date.parse(btcStart) + dayMs * i).toISOString().slice(0, 10))
const end = new Date(dates[dates.length - 1])
function windowStart(period: Period) {
  const first = new Date(end.getTime() + dayMs)
  first.setUTCMonth(first.getUTCMonth() - (period === '3M' ? 3 : Number(period[0]) * 12))
  return Math.max(0, dates.indexOf(first.toISOString().slice(0, 10)))
}
function rangeTick(max: number) {
  const raw = max / 4
  const scale = 10 ** Math.floor(Math.log10(raw))
  return ([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((x) => x * scale >= raw) ?? 10) * scale
}
function Chart({ rows }: { rows: DailyValue[] }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const host = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 760, height: 335 })
  const [hover, inspect] = useState<number | null>(null)
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (width && height) setSize({ width, height })
    })
    observer.observe(host.current!)
    return () => observer.disconnect()
  }, [])
  const { width: w, height: h } = size
  const left = w < 430 ? 45 : 63,
    right = w - 12,
    top = 18,
    bottom = h - 30
  const last = rows.length - 1
  const scale = useMemo(() => {
    const max = Math.max(...rows.map((row) => Math.max(row.value, row.invested)))
    const tick = rangeTick(max)
    const ticks = Math.ceil(max / tick)
    const x = (i: number) => left + (i / last) * (right - left)
    const y = (v: number) => bottom - (v / (tick * ticks)) * (bottom - top)
    let value = '',
      cash = ''
    for (const [i, row] of rows.entries()) {
      const px = x(i).toFixed(2)
      value += (i ? 'L' : 'M') + px + ' ' + y(row.value).toFixed(2)
      if (!i) cash = 'M' + px + ' ' + y(row.invested).toFixed(2)
      else if (row.invested !== rows[i - 1].invested) cash += 'H' + px + 'V' + y(row.invested).toFixed(2)
    }
    cash += 'H' + right
    return { x, y, tick, ticks, cash, value }
  }, [rows, last, left, right, bottom])
  const { x, y, ticks, tick, value, cash } = scale
  const cursor = hover ?? last
  const point = rows[cursor]
  const nx = w > 620 ? 6 : w > 400 ? 4 : 2
  function inspectX(clientX: number) {
    const rect = host.current!.getBoundingClientRect()
    const t = (((clientX - rect.left) * w) / rect.width - left) / (right - left)
    inspect(Math.round(last * Math.max(0, Math.min(1, t))))
  }
  return (
    <div
      ref={host}
      className="dca-plot"
      role="slider"
      aria-label="Inspect daily BTC value and cash invested"
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={cursor}
      aria-valuetext={
        dateLabel(point.date) + ', cash in ' + money(point.invested) + ', BTC value ' + money(point.value, 2)
      }
      tabIndex={0}
      onKeyDown={(e) => {
        const position: Record<string, number> = {
          ArrowLeft: cursor - 1,
          ArrowRight: cursor + 1,
          ArrowUp: cursor + 1,
          ArrowDown: cursor - 1,
          Home: 0,
          End: last,
          PageUp: cursor + 7,
          PageDown: cursor - 7,
        }
        if (e.key === 'Escape') inspect(null)
        else if (Object.hasOwn(position, e.key)) {
          e.preventDefault()
          inspect(Math.max(0, Math.min(last, position[e.key])))
        }
      }}
      onFocus={() => inspect((v) => v ?? last)}
      onPointerDown={(e) => {
        e.currentTarget.focus({ preventScroll: true })
        inspectX(e.clientX)
      }}
      onPointerMove={(e) => inspectX(e.clientX)}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'touch') inspect(null)
      }}
      onBlur={() => inspect(null)}
    >
      <svg width="100%" height="100%" viewBox={'0 0 ' + w + ' ' + h} aria-hidden="true">
        <defs>
          <linearGradient id={id + 'area'} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#ffa439" stopOpacity=".25" />
            <stop offset="1" stopColor="#ff9133" stopOpacity=".015" />
          </linearGradient>
        </defs>
        {Array.from({ length: ticks + 1 }, (_, i) => {
          const v = i * tick
          return (
            <g key={i}>
              <line
                x1={left}
                x2={right}
                y1={y(v)}
                y2={y(v)}
                stroke="#b8c0df27"
                strokeDasharray={i ? '3 4' : undefined}
              />
              <text x={left - 10} y={y(v) + 4} textAnchor="end">
                {v >= 1000 ? '$' + Number((v / 1000).toFixed(2)) + 'k' : money(v)}
              </text>
            </g>
          )
        })}
        {Array.from({ length: nx + 1 }, (_, i) => {
          const n = Math.round((i * last) / nx)
          return (
            <text x={x(n)} y={h - 6} textAnchor={i === 0 ? 'start' : i === nx ? 'end' : 'middle'} key={i}>
              {new Date(rows[n].date).toLocaleDateString('en-US', {
                timeZone: 'UTC',
                month: 'short',
                ...(last < 120 ? { day: 'numeric' } : { year: '2-digit' }),
              })}
            </text>
          )
        })}
        <path d={value + 'V' + bottom + 'H' + left + 'Z'} fill={'url(#' + id + 'area)'} />
        <path
          d={cash}
          data-series="cash"
          stroke="var(--cash)"
          strokeWidth="2.2"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d={value}
          data-series="bitcoin"
          stroke="var(--coin)"
          strokeWidth="2.2"
          strokeLinejoin="round"
          fill="none"
        />
        {hover !== null && (
          <line x1={x(cursor)} x2={x(cursor)} y1={top} y2={bottom} stroke="#ffffff65" strokeDasharray="3 3" />
        )}
        <circle
          cx={x(cursor)}
          cy={y(point.invested)}
          r="4.3"
          fill="var(--cash)"
          stroke="#101216"
          strokeWidth="2"
        />
        <circle
          cx={x(cursor)}
          cy={y(point.value)}
          r="4.5"
          fill="var(--coin)"
          stroke="#101216"
          strokeWidth="2"
        />
      </svg>
      {hover !== null && (
        <div
          className="dca-tooltip"
          style={{ left: Math.min(w - 185, Math.max(0, x(cursor) + (x(cursor) > w * 0.58 ? -194 : 15))) }}
        >
          <strong>{dateLabel(point.date)}</strong>
          <span>
            BTC value <b>{money(point.value, 2)}</b>
          </span>
          <span>
            Cash in <b>{money(point.invested)}</b>
          </span>
          <span>
            BTC price <b>{money(point.price, 2)}</b>
          </span>
        </div>
      )}
    </div>
  )
}

type DialProps = {
  label: string
  motion: boolean
  value: number
  onChange: (v: number) => void
  min: number
  max: number
  step: number
  display: string
}
function Dial({ label, motion, value, onChange, min, max, step, display }: DialProps) {
  return (
    <div className="dca-dial">
      <RotaryKnob
        label={label}
        accent="#ffab49"
        motion={motion}
        min={min}
        max={max}
        value={value}
        step={step}
        onValueChange={onChange}
      />
      <div>
        <span>{label}</span>
        <output>{display}</output>
        <div className="dca-fine">
          <Button
            variant="ghost"
            label={'Decrease ' + label}
            disabled={value <= min}
            onClick={() => onChange(value - step)}
          >
            <Minus size={14} />
          </Button>
          <Button
            variant="ghost"
            label={'Increase ' + label}
            disabled={value >= max}
            onClick={() => onChange(value + step)}
          >
            <Plus size={14} />
          </Button>
        </div>
      </div>
    </div>
  )
}
export function BitcoinDCA({
  motion = true,
  depth = 0.84,
}: {
  motion?: boolean
  depth?: number
  accent?: string
}) {
  const [plan, setPlan] = useState(starting)
  const [period, choosePeriod] = useState<Period>('2Y')
  const rows = useMemo(() => {
    const offset = windowStart(period)
    return simulateDCA(btcCloses.slice(offset), dates[offset], plan)
  }, [period, plan])
  const { amount, interval, initial } = plan
  const final = rows[rows.length - 1]
  const change = final.value - final.invested
  const changePlan = (field: keyof Strategy) => (v: number) => setPlan((p) => ({ ...p, [field]: v }))
  return (
    <section
      className="fm-dashboard dca"
      aria-label="Bitcoin DCA simulator"
      data-fm-motion={motion ? 'on' : 'off'}
      style={{ '--fm-depth': depth } as CSSProperties}
    >
      <div className="dca-workspace">
        <div className="dca-main">
          <div className="dca-totals">
            <div className="dca-coin">
              <BitcoinCoin motion={motion} />
            </div>
            <div className="dca-value">
              <h2 className="dca-series">
                <i />
                Bitcoin value
              </h2>
              <strong>{money(final.value, 2)}</strong>
            </div>
            <div className="dca-cash">
              <div className="dca-series">
                <i />
                Cash in
              </div>
              <strong>{money(final.invested)}</strong>
            </div>
            <div className="dca-result" data-down={change < 0}>
              <span>
                {change >= 0 ? <ArrowUpRight size={19} /> : <ArrowDownRight size={19} />}
                {((100 * change) / final.invested).toFixed(2)}%
              </span>
              <b>
                {change >= 0 ? '+' : ''}
                {money(change, 2)}
              </b>
            </div>
          </div>
          <div className="dca-range">
            <span>
              <CalendarDays size={14} />
              {dateLabel(rows[0].date)} – {dateLabel(final.date)}
            </span>
            <div className="dash-tabs" role="group" aria-label="Simulation period">
              {periods.map((p) => (
                <Button key={p} variant="ghost" aria-pressed={period === p} onClick={() => choosePeriod(p)}>
                  {p}
                </Button>
              ))}
            </div>
          </div>

          <Chart key={period} rows={rows} />
        </div>
        <section className="dca-settings">
          <div className="dash-head">
            <h2>DCA strategy</h2>
            <Button
              variant="ghost"
              label="Reset strategy"
              title="Reset strategy"
              onClick={() => {
                setPlan(starting)
                choosePeriod('2Y')
              }}
            >
              <RotateCcw size={16} />
            </Button>
          </div>
          <Dial
            label="Recurring buy"
            value={amount}
            motion={motion}
            min={5}
            max={500}
            step={5}
            display={money(amount)}
            onChange={changePlan('amount')}
          />
          <Dial
            label="Buy interval"
            value={interval}
            motion={motion}
            min={1}
            max={30}
            step={1}
            display={interval === 1 ? 'Daily' : 'Every ' + interval + ' days'}
            onChange={changePlan('interval')}
          />
          <Dial
            label="Initial deposit"
            value={initial}
            motion={motion}
            min={0}
            max={5000}
            step={100}
            display={money(initial)}
            onChange={changePlan('initial')}
          />
          <div className="dca-rule">
            <strong>
              First purchase <b>{money(initial + amount)}</b>
            </strong>
            <span>
              Includes the initial deposit and first recurring buy. Uses UTC closes and excludes fees and
              taxes.
            </span>
          </div>
        </section>
        <div className="dca-details">
          <dl className="dca-position">
            <div>
              <dt>Bitcoin held</dt>
              <dd>
                {final.coins.toFixed(8)} <small>BTC</small>
              </dd>
            </div>
            <div>
              <dt>Average cost</dt>
              <dd>{money(final.invested / final.coins, 2)}</dd>
            </div>
            <div>
              <dt>Last BTC price</dt>
              <dd>{money(final.price, 2)}</dd>
            </div>
            <div>
              <dt>Purchases</dt>
              <dd>{final.purchases}</dd>
            </div>
          </dl>
          <div className="dca-foot">
            <span>
              Historical simulation · Daily BTC-USD close ·{' '}
              <a href={btcSourceUrl} target="_blank" rel="noreferrer">
                {btcSource} ↗
              </a>
            </span>
            <a
              download={'bitcoin-dca-' + period + '.csv'}
              href={'data:text/csv;charset=utf-8,' + encodeURIComponent(dailyCsv(rows))}
            >
              <Download size={14} />
              Export CSV
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
