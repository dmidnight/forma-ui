import { useEffect, useRef, useState, type Dispatch, type SetStateAction, type ReactNode } from 'react'
import { Button as Key } from '@ui-sdk/react/button'
import { Toggle } from '@ui-sdk/react/toggle'
import { Radio, RadioGroup } from '@ui-sdk/react/radio'
import { NativeSelect } from './kit/native-select'
import { Slider } from './kit/slider'
import {
  Check,
  Download,
  Maximize,
  Minimize,
  Monitor,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Smartphone,
  Tablet,
  X,
} from 'lucide-react'
import { Orbit as OrbitIcon, Globe2, LayoutDashboard, Grid2x2, Palette } from 'lucide-react'
import { Instruments } from './kit/_space-kit'
import { Button } from './kit/button'
import { Card } from './kit/card'
import { DropdownMenu } from './kit/dropdown-menu'
import { Showcase } from './kit/_showcase'
import { Code } from './panels'
import { catalog, categories, install, matchesCategory, type Category } from './catalog'
import './workbench.css'

const materials = {
  Graphite: ['#232429', '#494950', '#101115'],
  Titanium: ['#40434a', '#787b84', '#181a1e'],
  Midnight: ['#1e2440', '#4c527e', '#0c0f24'],
  Plum: ['#342334', '#744665', '#180f1c'],
}
export const swatches = {
  Ember: '#ff702f',
  Amber: '#ffbc3d',
  Mint: '#44ebab',
  Sky: '#50acff',
  Iris: '#aa89ff',
  Rose: '#ff628e',
}
const fonts = {
  Geist: '"Geist Variable",system-ui,sans-serif',
  'Geist Mono': '"Geist Mono",monospace',
  System: 'system-ui,sans-serif',
  Serif: 'Georgia,serif',
}
export type Design = {
  accent: string
  motion: boolean
  depth: number
  radius: number
  material: keyof typeof materials
  font: keyof typeof fonts
}
export const initial: Design = {
  material: 'Graphite',
  font: 'Geist',
  accent: swatches.Ember,
  motion: true,
  depth: 84,
  radius: 18,
}
const presets: Record<string, Design> = {
  'Solar flare': initial,
  'Deep space': { ...initial, material: 'Midnight', accent: swatches.Iris, radius: 22, depth: 94 },
  'Mint condition': {
    ...initial,
    material: 'Graphite',
    accent: swatches.Mint,
    radius: 9,
    font: 'Geist Mono',
    depth: 96,
  },
  'Rose quartz': { ...initial, material: 'Plum', accent: swatches.Rose, radius: 26, font: 'System' },
  'Blue hour': { ...initial, material: 'Titanium', accent: swatches.Sky, radius: 8, depth: 56 },
}
export function loadDesign(): Design {
  try {
    const saved = JSON.parse(localStorage.getItem('forma.theme.1') || 'null')
    if (
      saved &&
      Object.hasOwn(materials, saved.material) &&
      Object.hasOwn(fonts, saved.font) &&
      /^#[a-f\d]{6}$/i.test(saved.accent) &&
      typeof saved.motion === 'boolean' &&
      Number.isInteger(saved.depth) &&
      saved.depth >= 0 &&
      saved.depth <= 100 &&
      Number.isInteger(saved.radius) &&
      saved.radius >= 3 &&
      saved.radius <= 30
    )
      return saved
  } catch {}
  return initial
}
export function tokens(d: Design) {
  const [panel, edge, well] = materials[d.material]
  const linear = [1, 3, 5].map((i) => {
    const channel = parseInt(d.accent.slice(i, i + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  const ink = linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722 > 0.18 ? '#100e0c' : '#ffffff'
  return {
    '--fm-accent': d.accent,
    '--fm-ink': ink,
    '--fm-motion': d.motion ? '1' : '0',
    '--fm-depth': String(d.depth / 100),
    '--fm-radius': d.radius + 'px',
    '--fm-font': fonts[d.font],
    '--fm-panel': panel,
    '--fm-edge': edge,
    '--fm-well': well,
  }
}
type Controls = { design: Design; set: Dispatch<SetStateAction<Design>>; reduced: boolean }
function Rail({ design: d, set, reduced, close }: Controls & { close?: () => void }) {
  const update = (part: Partial<Design>) => set((previous) => ({ ...previous, ...part }))
  const preset = Object.keys(presets).find((name) =>
    Object.entries(presets[name]).every(([k, v]) => d[k as keyof Design] === v),
  )
  function shuffle() {
    const choose = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)]
    set({
      ...d,
      accent: choose(Object.values(swatches).filter((v) => v !== d.accent)),
      material: choose(Object.keys(materials) as Design['material'][]),
      font: choose(Object.keys(fonts) as Design['font'][]),
      radius: choose([6, 12, 16, 22, 26]),
      depth: choose([52, 75, 85, 100]),
    })
  }
  return (
    <div className="design-rail">
      <div className="rail-title">
        <span>
          <SlidersHorizontal size={17} />
          Customize
        </span>
        {close && <div className="spacer" />}
        <Key className="icon" aria-label="Reset theme" title="Reset theme" onClick={() => set(initial)}>
          <RotateCcw size={15} />
        </Key>
        {close && (
          <Key className="icon" aria-label="Close customization" autoFocus onClick={close}>
            <X size={17} />
          </Key>
        )}
      </div>
      <div className="rail-section">
        <div className="rail-field">
          Preset
          <div className="rail-select">
            <i
              style={{
                background:
                  'linear-gradient(140deg,' + d.accent + ' 0%, ' + d.accent + ' 22%,#191921 61%,#09090c)',
              }}
            />
            <NativeSelect
              label="Preset"
              value={preset || ''}
              placeholder={preset ? undefined : 'Custom'}
              onValueChange={(name) => set(presets[name])}
              options={Object.keys(presets)}
            />
          </div>
        </div>
        <div className="rail-field">
          Material
          <RadioGroup
            className="materials"
            aria-label="Material"
            value={d.material}
            onValueChange={(material) => {
              if (material) update({ material })
            }}
          >
            {Object.entries(materials).map(([m, [panel, edge]]) => (
              <Radio key={m} title={m} aria-label={m} value={m}>
                <span
                  style={{
                    background:
                      'radial-gradient(circle at 32% 22%,#ffffff7a,transparent 31%),linear-gradient(142deg,' +
                      edge +
                      ',' +
                      panel +
                      ' 43%,#08090a 84%)',
                  }}
                />
              </Radio>
            ))}
          </RadioGroup>
        </div>
        <div className="rail-field">
          <div className="rail-row">
            Accent color{' '}
            <label className="custom-color">
              {d.accent.toUpperCase()}
              <input
                type="color"
                aria-label="Custom accent"
                value={d.accent}
                onChange={(e) => update({ accent: e.target.value })}
              />
            </label>
          </div>
          <RadioGroup
            className="colors"
            aria-label="Accent color"
            value={
              Object.keys(swatches).find((name) => swatches[name as keyof typeof swatches] === d.accent) ??
              null
            }
            onValueChange={(name) => {
              if (name) update({ accent: swatches[name as keyof typeof swatches] })
            }}
          >
            {Object.entries(swatches).map(([s, hex]) => (
              <Radio key={s} title={s} aria-label={s} value={s} style={{ background: hex }}>
                {hex === d.accent && <Check size={15} />}
              </Radio>
            ))}
          </RadioGroup>
        </div>
        <div className="rail-field">
          Font
          <div className="rail-select">
            <b>Aa</b>
            <NativeSelect
              label="Font"
              value={d.font}
              onValueChange={(font) => update({ font: font as Design['font'] })}
              options={Object.keys(fonts)}
            />
          </div>
        </div>
      </div>
      <div className="rail-section">
        <Slider
          label="3D depth"
          className="rail-depth"
          value={d.depth}
          onValueChange={(depth) => update({ depth })}
        />
        <Slider
          label="Corner radius"
          className="rail-radius"
          min={3}
          max={30}
          value={d.radius}
          onValueChange={(radius) => update({ radius })}
        />
        <Toggle
          className="rail-row motion"
          aria-label="Motion"
          disabled={reduced}
          pressed={d.motion && !reduced}
          onPressedChange={(motion) => update({ motion })}
        >
          Motion
          <span className="knob" />
        </Toggle>
      </div>
      <div className="rail-actions">
        <Key className="btn" aria-label="Shuffle theme" onClick={shuffle}>
          <Shuffle size={16} />
          Shuffle theme
        </Key>
      </div>
    </div>
  )
}

const modes = [
  { label: 'Component orbit', value: 'orbit', icon: <OrbitIcon size={17} /> },
  { label: 'Dashboard', value: 'dashboard', icon: <LayoutDashboard size={17} /> },
  { label: 'Website', value: 'website', icon: <Globe2 size={17} /> },
  { label: 'All components', value: 'all', icon: <Grid2x2 size={17} /> },
]

const studioPanel = () => (location.hash === '#studio/assistant' ? 'Assistant' : 'Player')
export function SpatialStudio(props: Controls) {
  const { design, reduced } = props
  const [panel, setPanel] = useState<string>(studioPanel)
  useEffect(() => {
    const sync = () => setPanel(studioPanel())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  const [editing, setEditing] = useState(false)
  const button = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!editing) return
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || document.querySelector('dialog[open],:popover-open')) return
      setEditing(false)
      button.current?.querySelector('button')?.focus()
    }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [editing])
  return (
    <div className="spatial-studio" data-editing={editing}>
      <Instruments
        accent={design.accent}
        depth={design.depth / 100}
        motion={!reduced && design.motion}
        panel={panel}
        onPanelChange={(next) => {
          setPanel(next)
          if (next === 'Assistant' || location.hash === '#studio/assistant') {
            window.history.replaceState(null, '', next === 'Assistant' ? '#studio/assistant' : '#studio')
          }
        }}
      />
      <div className="mode-picker">
        <OrbitIcon size={17} />
        <DropdownMenu
          label="Spatial view"
          items={modes}
          onSelect={(mode) => {
            location.hash = mode === 'orbit' ? 'components/orbit' : 'studio/' + mode
          }}
        />
      </div>
      <div className="custom-toggle" ref={button}>
        <Button
          label="Customize"
          variant="secondary"
          aria-expanded={editing}
          onClick={() => setEditing(!editing)}
        >
          <Palette size={17} />
          <span>Customize</span>
          <i />
        </Button>
      </div>
      {editing && (
        <>
          <div className="theme-veil" onClick={() => setEditing(false)} />
          <Card className="theme-drawer" tilt={false}>
            <Rail {...props} close={() => setEditing(false)} />
          </Card>
        </>
      )}
    </div>
  )
}

const pages = { dashboard: 'Dashboard', website: 'Website', all: 'All components' }
type Page = keyof typeof pages
const studioPage = (): Page =>
  location.hash === '#studio/all' ? 'all' : location.hash === '#studio/website' ? 'website' : 'dashboard'
export function Studio({ design, set, reduced, children }: Controls & { children: ReactNode }) {
  const [view, setView] = useState<Page>(studioPage)
  const [width, setWidth] = useState(0)
  const [full, setFull] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const customize = useRef<HTMLButtonElement>(null)
  function closeDrawer() {
    setDrawer(false)
    customize.current?.focus({ preventScroll: true })
  }
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape' && !document.querySelector('dialog[open]')) {
        setFull(false)
        if (drawer) closeDrawer()
      }
    }
    const navigate = () => setView(studioPage())
    window.addEventListener('hashchange', navigate)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('hashchange', navigate)
    }
  }, [drawer])
  return (
    <div className={'studio' + (full ? ' fullscreen' : '') + (drawer ? ' editing' : '')} data-view={view}>
      <aside className="rail">
        <Rail design={design} set={set} reduced={reduced} close={drawer ? closeDrawer : undefined} />
      </aside>
      {drawer && <div className="rail-shade" onClick={closeDrawer} />}
      <section className="workbench">
        <div className={view === 'dashboard' ? 'studio-bar page-bar' : 'studio-bar'}>
          <button
            ref={customize}
            className="mobile-customize icon"
            aria-label="Customize"
            aria-expanded={drawer}
            onClick={() => setDrawer(true)}
          >
            <SlidersHorizontal size={17} />
          </button>
          <div className={view === 'dashboard' ? 'canvas-tabs page-tabs' : 'canvas-tabs'}>
            <Key
              aria-label="Spatial view"
              onClick={() => {
                location.hash = 'studio'
              }}
            >
              <OrbitIcon size={15} />
              Spatial view
            </Key>
            <RadioGroup
              aria-label="Studio layout"
              value={pages[view]}
              onValueChange={(name) => {
                const target = (Object.keys(pages) as Page[]).find((key) => pages[key] === name)
                if (target) location.hash = 'studio/' + target
              }}
            >
              {(Object.keys(pages) as Page[]).map((key) => (
                <Radio key={key} value={pages[key]} aria-label={pages[key]}>
                  {pages[key]}
                </Radio>
              ))}
            </RadioGroup>
          </div>
          <div className="spacer" />
          <div className="sizes">
            {(
              [
                [Monitor, 0, 'Desktop'],
                [Tablet, 768, 'Tablet'],
                [Smartphone, 390, 'Mobile'],
              ] as const
            ).map(([Icon, w, label]) => (
              <button
                key={w}
                className="icon"
                title={label}
                aria-label={label + ' preview'}
                aria-pressed={width === w}
                onClick={() => setWidth(w)}
              >
                <Icon size={16} />
              </button>
            ))}
          </div>
          <span className="separator" />
          <button
            className="icon"
            title={full ? 'Exit full screen' : 'Full screen'}
            aria-label={full ? 'Exit full screen' : 'Full screen'}
            onClick={() => {
              setFull(!full)
              setDrawer(false)
            }}
          >
            {full ? <Minimize size={16} /> : <Maximize size={16} />}
          </button>
        </div>
        <div className="stage-space">
          <div className="stage-preview" style={{ maxWidth: width || 1360 }}>
            {view === 'all' ? (
              children
            ) : (
              <Showcase page={view} motion={design.motion && !reduced} accent={design.accent} />
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

export function Export({ design, close }: { design: Design; close: () => void }) {
  const modal = useRef<HTMLDialogElement>(null)
  const [tab, setTab] = useState('Theme')
  const [category, choose] = useState<Category>('All')
  const items = catalog.filter((item) => matchesCategory(item, category))
  useEffect(() => {
    const el = modal.current!
    el.showModal()
    return () => el.close()
  }, [])
  const css =
    ':root {\n' +
    Object.entries(tokens(design))
      .map(([k, v]) => '  ' + k + ': ' + v + ';')
      .join('\n') +
    '\n  font-family: var(--fm-font);\n}' +
    (design.motion
      ? ''
      : '\n\n:where([class*="fm-"],[class*="fm-"] *, .os *) {\n  animation: none !important;\n  transition: none !important;\n}')
  return (
    <dialog
      className="detail-dialog"
      ref={modal}
      aria-labelledby="export-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      onCancel={close}
    >
      <div className="detail">
        <div className="row">
          <h2 id="export-title">Get code</h2>
          <button className="icon" onClick={close} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <div className="subtabs export-tabs">
          {['Theme', 'Space', 'Components', 'Showcase', 'Agent'].map((t) => (
            <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
        {tab === 'Theme' ? (
          <>
            <p>
              Copy your theme into the global stylesheet of your React project.{' '}
              {design.font.startsWith('Geist') &&
                'Load ' + design.font + ' in your app to match the preview.'}
            </p>
            <Code title="forma.css" text={css} />
            <a
              className="btn primary"
              download="forma.css"
              href={'data:text/css;charset=utf-8,' + encodeURIComponent(css)}
            >
              <Download size={14} /> Download CSS
            </a>
          </>
        ) : tab === 'Space' ? (
          <>
            <p>
              Install the same scene, orbit controls and curved gallery used by this site. Add the CSS from
              Theme to match your settings.
            </p>
            <Code text={install('forma-space')} />
            <Code
              title="App.tsx"
              text={
                '"use client"\n\nimport { Space, Instruments } from "@/components/forma/_space-kit"\n\nconst scene = { accent: "' +
                design.accent +
                '", depth: ' +
                design.depth / 100 +
                ', motion: ' +
                design.motion +
                ' }\n\nexport default function App() {\n  return (\n    <Space {...scene}>\n      <Instruments {...scene} />\n    </Space>\n  )\n}'
              }
            />
            <p>
              For the 3D carousel alone,{' '}
              <a href="#components/preview/orbit" onClick={close}>
                preview and install Orbit
              </a>
              . See{' '}
              <a href="#docs" onClick={close}>
                the guide
              </a>{' '}
              for a custom scene.
            </p>
          </>
        ) : tab === 'Components' ? (
          <>
            <p>
              Install editable source files from GitHub Pages in a React project configured for shadcn.
            </p>
            <select
              aria-label="Component category"
              value={category}
              onChange={(event) => choose(event.target.value as Category)}
            >
              {categories.map((name) => (
                <option key={name} value={name}>
                  {name === 'All' ? 'All components' : name}
                </option>
              ))}
            </select>
            <Code
              title={'Install ' + items.length + ' components'}
              text={install(...items.map(({ slug }) => slug))}
            />
            <p>
              For a single component, open its Usage tab in the{' '}
              <a href="#components" onClick={close}>
                catalog
              </a>
              .
            </p>
          </>
        ) : tab === 'Showcase' ? (
          <>
            <p>
              Install the editable dashboard and website with the components, Three.js artwork and local
              synthesizer they use. Add your theme CSS from the Theme tab.
            </p>
            <Code text={install('forma-showcase')} />
            <Code
              title="App.tsx"
              text={
                '"use client"\n\nimport { Showcase } from "@/components/forma/_showcase"\n\nexport default function App() {\n  return <Showcase page="' +
                (studioPage() === 'website' ? 'website' : 'dashboard') +
                '" accent="' +
                design.accent +
                '" motion={' +
                design.motion +
                '} />\n}'
              }
            />
            <p>
              Change the page to <code>"website"</code> to use the landing page.
            </p>
          </>
        ) : (
          <>
            <p>Add the scoped WebMCP bridge to a project with Forma controls.</p>
            <Code text={install('forma-agent')} />
            <a className="btn" href="#docs" onClick={close}>
              Integration guide
            </a>
          </>
        )}
      </div>
    </dialog>
  )
}
