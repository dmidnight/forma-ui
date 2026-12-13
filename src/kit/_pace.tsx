'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Minus, Plus, Search, ShoppingBag, X } from 'lucide-react'
import { Button } from '@ui-sdk/react/button'
import { GravityField, GravityPad, useGravity, type GravityItem } from './gravity'
import './_pace.css'

const artRoot = './pace/'

const shoes = [
  {
    id: 'ridge',
    label: 'Ridge 04',
    color: 'Tangerine',
    swatch: '#ff6026',
    price: 165,
    weights: [55, 25, 20],
    terrain: 'Road to trail',
    mass: 260,
    drop: 6,
    fit: 'Wide toe box',
  },
  {
    id: 'grove',
    label: 'Grove 02',
    color: 'Moss',
    swatch: '#8b9473',
    price: 180,
    weights: [90, 5, 5],
    terrain: 'Technical trails',
    mass: 285,
    drop: 5,
    fit: 'Secure fit',
  },
  {
    id: 'onyx',
    label: 'Onyx 06',
    color: 'Graphite',
    swatch: '#383838',
    price: 155,
    weights: [10, 46, 44],
    terrain: 'City miles',
    mass: 244,
    drop: 8,
    fit: 'Regular fit',
  },
  {
    id: 'ember',
    label: 'Ember 01',
    color: 'Honey',
    swatch: '#ca883d',
    price: 125,
    weights: [8, 12, 80],
    terrain: 'Everyday comfort',
    mass: 239,
    drop: 10,
    fit: 'Relaxed fit',
  },
  {
    id: 'aero',
    label: 'Aero 03',
    color: 'Sky',
    swatch: '#91b8df',
    price: 145,
    weights: [6, 86, 8],
    terrain: 'Road racing',
    mass: 196,
    drop: 4,
    fit: 'Close fit',
  },
] satisfies (GravityItem & {
  color: string
  swatch: string
  price: number
  terrain: string
  mass: number
  drop: number
  fit: string
})[]
type Shoe = (typeof shoes)[number]
type Line = { shoe: Shoe; size: number; count: number }
type Sheet = 'Choose size' | 'Compare' | 'Fit guide' | 'Search' | 'Bag'
const sizes = Array.from({ length: 15 }, (_, i) => 5 + i / 2)

function Art({ shoe }: { shoe: Shoe }) {
  return <img draggable={false} src={artRoot + shoe.id + '.webp'} alt="" />
}

export function Pace({ depth, motion }: { depth?: number; motion?: boolean; accent?: string }) {
  const gravity = useGravity({ items: shoes, defaultWeights: [0.55, 0.25, 0.2] })
  const { active } = gravity
  const [sheet, show] = useState<Sheet | null>(null)
  const [query, search] = useState('')
  const [other, compare] = useState(shoes[1])
  const [size, choose] = useState<number>()
  const [bag, setBag] = useState<Line[]>([])
  const count = bag.reduce((total, line) => total + line.count, 0)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = dialog.current!
    if (sheet) {
      if (!node.open) node.showModal()
      node.scrollTop = 0
      const target = node.querySelector<HTMLElement>(sheet === 'Search' ? 'input' : 'h3')
      target?.focus({ preventScroll: true })
    } else node.close()
  }, [sheet])

  function openSizes(shoe: Shoe) {
    gravity.select(shoe.id)
    choose(undefined)
    show('Choose size')
  }
  function add() {
    if (!size) return
    const line = bag.find((item) => item.shoe === active && item.size === size)
    setBag(
      line
        ? bag.map((item) => (item === line ? { ...line, count: line.count + 1 } : item))
        : [...bag, { shoe: active, size, count: 1 }],
    )
    show('Bag')
  }
  function changeQuantity(line: Line, delta: number) {
    setBag(
      bag
        .map((item) => (item === line ? { ...line, count: item.count + delta } : item))
        .filter((item) => item.count),
    )
  }
  const found = shoes.filter((s) =>
    [s.label, s.color, s.terrain].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  )
  function openCollection() {
    search('')
    show('Search')
  }
  return (
    <section
      className="fm-pace"
      data-fm-motion={motion === false ? 'off' : undefined}
      aria-label="Pace running shoes"
    >
      <div className="pace-top">
        <Button className="pace-mark" aria-label="Pace home" onClick={gravity.reset}>
          PACE
        </Button>
        <Button className="pace-shop" onClick={openCollection}>
          Shop
        </Button>
        <Button
          onClick={() => {
            compare(gravity.ranked.find((item) => item !== active)!)
            show('Compare')
          }}
        >
          Compare
        </Button>
        <Button className="pace-guide" onClick={() => show('Fit guide')}>
          Fit guide
        </Button>
        <Button className="pace-search" aria-label="Search shoes" onClick={openCollection}>
          <Search size={21} strokeWidth={1.75} />
        </Button>
        <Button className="pace-bag" aria-label={'Bag (' + count + ')'} onClick={() => show('Bag')}>
          <ShoppingBag size={19} strokeWidth={1.7} /> Bag ({count})
        </Button>
      </div>
      <div className="pace-home">
        <div className="pace-intro">
          <h2>
            How do <br />
            you run?
          </h2>
          <p>Drag the dot to find your pair.</p>
        </div>
        <GravityPad
          gravity={gravity}
          axes={['Trail', 'Road', 'Everyday']}
          label="Running preferences"
          className="pace-pad"
        />
        <GravityField
          gravity={gravity}
          label="Running shoes"
          className="pace-products"
          depth={depth}
          motion={motion}
          renderItem={(shoe) => <Art shoe={shoe} />}
        />
        <div className="pace-product">
          <div className="pace-id">
            <strong>{active.label}</strong>
            <span>${active.price}</span>
          </div>
          <div role="group" aria-label="Shoe collection" className="pace-swatches">
            {shoes.map((shoe) => (
              <Button
                key={shoe.id}
                title={shoe.label + ' · ' + shoe.color}
                aria-label={'Select ' + shoe.label}
                aria-pressed={active === shoe}
                onClick={() => gravity.select(shoe.id)}
              >
                <span style={{ backgroundColor: shoe.swatch }} />
              </Button>
            ))}
          </div>
          <Button className="pace-action" onClick={() => openSizes(active)}>
            Choose size <ArrowUpRight size={20} />
          </Button>
        </div>
      </div>
      <dialog
        ref={dialog}
        className="pace-dialog"
        aria-label={sheet ?? 'Pace'}
        onCancel={() => show(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) show(null)
        }}
      >
        <div className="pace-sheet">
          <div className="pace-heading">
            <h3 tabIndex={-1}>{sheet}</h3>
            <Button aria-label="Close" onClick={() => show(null)}>
              <X size={24} />
            </Button>
          </div>
          {sheet === 'Search' && (
            <>
              <input
                type="search"
                value={query}
                aria-label="Search the collection"
                placeholder="Try trail, road or sky"
                onChange={(e) => search(e.target.value)}
              />
              {found.map((shoe) => (
                <Button
                  key={shoe.id}
                  className="pace-row"
                  onClick={() => {
                    gravity.select(shoe.id)
                    show(null)
                  }}
                >
                  <Art shoe={shoe} />
                  <span>
                    <b>{shoe.label}</b>
                    <small>{shoe.terrain}</small>
                  </span>
                  ${shoe.price}
                </Button>
              ))}
              {!found.length && <p>No pairs found. Try another color or terrain.</p>}
            </>
          )}
          {sheet === 'Compare' && (
            <>
              <select
                aria-label="Compare with"
                value={other.id}
                onChange={(e) => compare(shoes.find((s) => s.id === e.target.value)!)}
              >
                {shoes
                  .filter((s) => s !== active)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      Compare with {s.label}
                    </option>
                  ))}
              </select>
              <div className="pace-comparison">
                {[active, other].map((shoe) => (
                  <div key={shoe.id}>
                    <Art shoe={shoe} />
                    <strong>{shoe.label}</strong>
                    <span>${shoe.price}</span>
                    <span>{shoe.terrain}</span>
                    <span>{shoe.fit}</span>
                    <span>{shoe.mass} g</span>
                    <span>{shoe.drop} mm drop</span>
                    <Button
                      className="pace-action"
                      aria-label={'Choose ' + shoe.label}
                      onClick={() => openSizes(shoe)}
                    >
                      Choose size
                    </Button>
                  </div>
                ))}
              </div>
            </>
          )}
          {sheet === 'Fit guide' && (
            <>
              <p>Measure from heel to longest toe. Use the longer foot and round up between sizes.</p>
              <div className="pace-size-table">
                <b>US unisex</b>
                <b>Foot length</b>
                {sizes.map((n) => (
                  <div key={n}>
                    <span>{n}</span>
                    <span>{(23 + (n - 5) * 0.85).toFixed(1)} cm</span>
                  </div>
                ))}
              </div>
              <Button className="pace-action" onClick={() => openSizes(active)}>
                Choose size <ArrowUpRight size={18} />
              </Button>
            </>
          )}
          {sheet === 'Choose size' && (
            <>
              <div className="pace-row">
                <Art shoe={active} />
                <span>
                  <b>{active.label}</b>
                  <small>
                    {active.fit} · {active.color}
                  </small>
                </span>
                ${active.price}
              </div>
              <div className="pace-size-header">
                US unisex <Button onClick={() => show('Fit guide')}>Fit guide</Button>
              </div>
              <div className="pace-sizes">
                {sizes.map((n) => (
                  <Button key={n} aria-label={'US ' + n} aria-pressed={n === size} onClick={() => choose(n)}>
                    {n}
                  </Button>
                ))}
              </div>
              <Button className="pace-action" disabled={!size} onClick={add}>
                Add to bag <Plus size={18} />
              </Button>
            </>
          )}
          {sheet === 'Bag' && (
            <>
              {!bag.length && <p>Your bag is empty.</p>}
              {bag.map((line) => (
                <div className="pace-row" key={line.shoe.id + line.size}>
                  <Art shoe={line.shoe} />
                  <span>
                    <b>{line.shoe.label}</b>
                    <small>
                      US {line.size} · ${line.shoe.price * line.count}
                    </small>
                  </span>
                  <Button
                    aria-label={'Decrease ' + line.shoe.label + ' size ' + line.size}
                    onClick={() => changeQuantity(line, -1)}
                  >
                    <Minus size={16} />
                  </Button>
                  {line.count}
                  <Button
                    aria-label={'Increase ' + line.shoe.label + ' size ' + line.size}
                    onClick={() => changeQuantity(line, 1)}
                  >
                    <Plus size={16} />
                  </Button>
                </div>
              ))}
              {count > 0 && (
                <b>Subtotal ${bag.reduce((total, line) => total + line.shoe.price * line.count, 0)}</b>
              )}
              <p>Demo bag only. No payment or shipping.</p>
              <Button className="pace-action" onClick={() => show(null)}>
                Continue shopping
              </Button>
            </>
          )}
        </div>
      </dialog>
    </section>
  )
}
