import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Box,
  Check,
  ChevronDown,
  CodeXml,
  Command,
  Maximize2,
  Search,
  X,
  RotateCcw,
  AudioLines,
  Orbit as OrbitIcon,
  LayoutGrid,
  Network,
} from 'lucide-react'
import { createKitAgent, type KitAgent } from './kit/agent'
import {
  categories,
  catalog,
  matchesCategory,
  Demo,
  displayValue,
  type Category,
  type Item,
  type Value,
} from './catalog'
import { Details, GravityExamples, Guide } from './panels'
import './app.css'

import { DropdownMenu } from './kit/dropdown-menu'
import { Space, Wall, Orbit } from './kit/_space-kit'
import { Button } from './kit/button'
import { Kbd } from './kit/kbd'
import { Depth, Card } from './kit/card'
import { AgentPanel } from './inspector'
import { swatches, loadDesign, tokens, Studio, SpatialStudio, Export } from './studio'
import './page-bar.css'
import { Examples, ExampleCode, exampleId } from './examples'
import './shell.css'
import './components.css'
const defaults = Object.fromEntries(catalog.map((i) => [i.slug, i.initial]))
const searchTerms: Record<string, string> = {
  orbit: ' 3d carousel spatial studio',
  gravity: ' 3d spatial discovery preference triangle ranking product finder pace away shoes travel',
  assistant: ' ai chat astra conversation generative ui studio',
}
const categoryOptions = categories.map((c) => ({ label: c === 'All' ? 'All categories' : c, value: c }))
function linkedPreview() {
  const item = catalog.find((entry) => location.hash === '#components/preview/' + entry.slug)
  return item ? { item, code: false } : undefined
}
function page() {
  const { hash } = location
  const example = exampleId(hash)
  if (example) return { example }
  if (hash === '#components/orbit') return 'orbit'
  if (hash === '#docs') return 'docs'
  if (hash === '#webmcp') return 'webmcp'
  if (hash === '#components' || linkedPreview()) return 'components'
  if (['#studio/dashboard', '#studio/website', '#studio/all'].includes(hash)) return 'studio'
  return 'space'
}

function App() {
  const [route, setRoute] = useState(page)
  const [focus, chooseFocus] = useState('button')
  const [filter, setFilter] = useState<Category>('All')
  const [query, setQuery] = useState('')
  const [values, setValues] = useState<Record<string, Value>>(defaults)
  const [modal, setModal] = useState(linkedPreview)
  const [palette, setPalette] = useState(false)
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [design, setDesign] = useState(loadDesign)
  const [exporting, setExporting] = useState(false)
  const { accent, motion } = design
  useEffect(() => {
    try {
      localStorage.setItem('forma.theme.1', JSON.stringify(design))
    } catch {}
    const root = document.documentElement
    for (const [k, v] of Object.entries(tokens(design))) root.style.setProperty(k, v)
    root.dataset.fmMotion = motion && !reduced ? 'on' : 'off'
  }, [design, reduced])
  const [agent, setAgent] = useState<KitAgent>()

  const [toast, setToast] = useState('')
  const gallery = useRef<HTMLDivElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const timer = useRef<number>(0)

  const settings = { accent, motion: motion && !reduced, depth: design.depth / 100 }
  const results = catalog.filter(
    (item) =>
      matchesCategory(item, filter) &&
      (item.name + ' ' + item.category + ' ' + item.slug + (searchTerms[item.slug] ?? ''))
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  )
  const library = route === 'components'
  const spatial = route === 'space' || route === 'orbit'
  const example = typeof route === 'object' ? route.example : null
  const update = (item: Item, value: Value) => {
    setValues((old) => ({ ...old, [item.slug]: value }))
    if (item.slug === 'push-button' && value) {
      setToast('Command fired · ' + displayValue(item, value))
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setToast(''), 1600)
    }
  }

  useEffect(() => {
    const bridge = createKitAgent(gallery.current!)
    setAgent(bridge)
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const onMotion = () => setReduced(media.matches)
    const close = (event: PointerEvent) => {
      if (!menu.current?.contains(event.target as Node)) setPalette(false)
    }
    const navigate = () => {
      setRoute(page())
      if (document.activeElement !== search.current) setQuery('')
      setFilter('All')
      setModal(linkedPreview())
      setExporting(false)
      setPalette(false)
      window.scrollTo({ top: 0 })
    }
    const keyboard = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPalette(false)
      if (
        !document.querySelector('dialog[open]') &&
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === 'k'
      ) {
        e.preventDefault()
        if (page() !== 'components' && page() !== 'webmcp') location.hash = 'components'
        search.current?.focus()
        search.current?.select()
      }
    }
    window.addEventListener('hashchange', navigate)
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', keyboard)
    media.addEventListener('change', onMotion)
    return () => {
      window.removeEventListener('hashchange', navigate)
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', keyboard)
      media.removeEventListener('change', onMotion)
      bridge.dispose()
    }
  }, [])

  const preview = (item: Item) => {
    const model = (
      <div className="model">
        <Demo item={item} {...settings} value={values[item.slug]} onChange={(v) => update(item, v)} />
      </div>
    )
    const expand = (
      <button
        className="icon expand"
        aria-label={'Expand ' + item.name}
        title="Expand preview"
        onClick={() => setModal({ item, code: false })}
      >
        <Maximize2 size={16} />
      </button>
    )
    const status = (
      <span className="status" aria-hidden="true">
        {displayValue(item, values[item.slug])}
      </span>
    )
    const title = (
      <button
        className="title"
        aria-label={'Inspect ' + item.name}
        onClick={() => setModal({ item, code: false })}
      >
        {item.name}
      </button>
    )
    const code = (
      <button
        className="icon code"
        title="View code"
        aria-label={'View ' + item.name + ' code'}
        onClick={() => setModal({ item, code: true })}
      >
        <CodeXml size={19} />
      </button>
    )
    return (
      <article
        className={(library ? 'catalog-item' : 'card') + (item.demo ? ' kit-card' : '')}
        key={item.slug}
        data-fm-component={item.name}
        data-component={item.slug}
      >
        {library ? (
          <>
            <header>
              {title}
              {status}
              {expand}
              {code}
            </header>
            <div className="catalog-demo">{model}</div>
            {results.length === 1 && <p className="catalog-help">{item.help}</p>}
            {item.slug === 'gravity' && <GravityExamples />}
          </>
        ) : (
          <>
            <div className="preview">
              {model}
              {expand}
              {status}
            </div>
            <footer>
              {title}
              {code}
            </footer>
          </>
        )}
      </article>
    )
  }
  const previews = (library || route === 'webmcp' || route === 'studio') && (
    <>
      {results.map(preview)}
      {!results.length && (
        <div className="empty">
          <Box />
          <h2>No components found</h2>
          <button
            className="btn"
            onClick={() => {
              setFilter('All')
              setQuery('')
            }}
          >
            <RotateCcw size={14} />
            Clear filters
          </button>
        </div>
      )}
    </>
  )
  const collection = !previews ? null : library ? (
    <div className="catalog-grid">{previews}</div>
  ) : (
    <Wall className="gallery" motion={settings.motion} depth={settings.depth}>
      {previews}
    </Wall>
  )
  return (
    <Space
      accent={accent}
      depth={design.depth / 100}
      motion={settings.motion}
      away={!spatial}
      className="forma-site"
    >
      <header className="site-header">
        <div className="wrap topbar">
          <a
            className="brand"
            href="#studio"
            onClick={() => {
              setFilter('All')
              setQuery('')
            }}
          >
            <Depth className="forma-mark" aria-hidden>
              <i />
              <i />
              <i />
            </Depth>
            Forma UI
          </a>
          <nav>
            <a href="#studio" aria-current={route === 'studio' || route === 'space' ? 'page' : undefined}>
              Studio
            </a>
            <a
              href="#components"
              aria-current={route === 'components' || route === 'orbit' ? 'page' : undefined}
            >
              Components
            </a>
            <a href="#examples" aria-current={example ? 'page' : undefined}>
              Examples
            </a>
            <a href="#docs" aria-current={route === 'docs' ? 'page' : undefined}>
              Docs
            </a>
            <a href="#webmcp" aria-current={route === 'webmcp' ? 'page' : undefined}>
              <Network size={15} /> WebMCP
            </a>
          </nav>
          <div className="spacer" />
          <div className="search" onClick={() => search.current?.focus()}>
            <Search size={16} />
            <input
              ref={search}
              aria-label="Search components"
              placeholder="Search components..."
              value={query}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setQuery('')
                  e.currentTarget.blur()
                }
              }}
              onFocus={() => {
                if (route !== 'components' && route !== 'webmcp') location.hash = 'components'
              }}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query ? (
              <button
                onClick={() => {
                  setQuery('')
                  search.current?.focus()
                }}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            ) : (
              <Kbd>
                <Command size={12} />K
              </Kbd>
            )}
          </div>
          <Button
            label="Get code"
            className="site-code"
            data-agent-hidden=""
            onClick={() => setExporting(true)}
          >
            <CodeXml size={16} /> Get code
          </Button>
        </div>
      </header>
      <main
        className={
          library
            ? 'component-page'
            : example
              ? 'examples-page'
              : spatial
                ? 'home-space'
                : route === 'studio'
                  ? 'studio-page'
                  : 'wrap'
        }
      >
        {route === 'docs' && (
          <Card className="guide-panel" tilt={false}>
            <Guide />
          </Card>
        )}
        {(library || route === 'webmcp') && (
          <>
            {!library && (
              <div className="heading">
                <div className="catalog-title">
                  <h1>WebMCP</h1>
                </div>
                <p>Inspect the live controls and run actions through the same tools available to agents.</p>
              </div>
            )}
            <div className={library ? 'page-bar catalog-bar' : 'toolbar'}>
              {library && (
                <h1>
                  Components <span aria-live="polite">{results.length}</span>
                </h1>
              )}
              <div
                className={library ? 'page-tabs catalog-categories' : 'filters'}
                role="group"
                aria-label="Filter components"
                data-agent-hidden=""
              >
                {categories.map((c) => (
                  <Button
                    variant="ghost"
                    key={c}
                    aria-pressed={filter === c}
                    label={c === 'All' ? 'All components' : c}
                    onClick={() => setFilter(c)}
                  >
                    {c === 'All' && !library ? 'All components' : c}
                  </Button>
                ))}
              </div>
              {library && (
                <DropdownMenu
                  className="catalog-select"
                  label={filter === 'All' ? 'All categories' : filter}
                  items={categoryOptions}
                  onSelect={(v) => setFilter(v as Category)}
                />
              )}
              <div className="options">
                <div className="palette" ref={menu}>
                  <button className="plain" aria-expanded={palette} onClick={() => setPalette(!palette)}>
                    <span className="dot" style={{ background: accent }} />
                    Accent
                    <ChevronDown size={14} />
                  </button>
                  {palette && (
                    <div className="swatches">
                      {Object.entries(swatches).map(([label, hex]) => (
                        <button
                          key={hex}
                          onClick={() => {
                            setDesign({ ...design, accent: hex })
                            setPalette(false)
                          }}
                          aria-pressed={accent === hex}
                        >
                          <span className="dot" style={{ background: hex }} />
                          {label}
                          {accent === hex && <Check size={14} />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <span className="separator" />
                <button
                  className="plain motion"
                  aria-pressed={settings.motion}
                  disabled={reduced}
                  title={reduced ? 'Reduced motion enabled on this device' : 'Toggle motion'}
                  onClick={() => setDesign({ ...design, motion: !motion })}
                >
                  Motion
                  <span className="knob" />
                </button>
              </div>
              {library && (
                <Button
                  className="orbit-open"
                  variant="ghost"
                  data-agent-hidden=""
                  onClick={() => {
                    chooseFocus(results[1]?.slug ?? results[0]?.slug ?? 'button')
                    location.hash = 'components/orbit'
                  }}
                >
                  <OrbitIcon size={17} />
                  Orbit view
                </Button>
              )}
            </div>
          </>
        )}
        <div className={route === 'webmcp' ? 'with-agent' : ''}>
          {route === 'webmcp' && agent && <AgentPanel agent={agent} items={results} values={values} />}
          <div ref={gallery} className="live-region">
            {example ? (
              <Examples
                page={example}
                motion={settings.motion}
                accent={accent}
                depth={settings.depth}
                openSource={() => setExporting(true)}
              />
            ) : route === 'orbit' ? (
              <div className="spatial-studio">
                <Orbit
                  fullScreen
                  className="catalog-orbit"
                  label="component"
                  depth={design.depth / 100}
                  motion={settings.motion}
                  value={Math.max(
                    0,
                    results.findIndex((item) => item.slug === focus),
                  )}
                  onValueChange={(i) => chooseFocus(results[i].slug)}
                  items={results.map((item) => ({ label: item.name, width: 394, content: preview(item) }))}
                />
                <div className="mode-picker">
                  <LayoutGrid size={16} />
                  <Button
                    className="wall-back"
                    variant="secondary"
                    label="Wall view"
                    onClick={() => {
                      location.hash = 'components'
                    }}
                  >
                    Wall view
                  </Button>
                </div>
                <div className="custom-toggle">
                  <DropdownMenu
                    label={filter === 'All' ? 'All categories' : filter}
                    items={categoryOptions}
                    onSelect={(v) => setFilter(v as Category)}
                  />
                </div>
              </div>
            ) : route === 'space' ? (
              <SpatialStudio design={design} set={setDesign} reduced={reduced} />
            ) : route === 'studio' ? (
              <Studio design={design} set={setDesign} reduced={reduced}>
                {collection}
              </Studio>
            ) : (
              collection
            )}
          </div>
        </div>
      </main>
      {exporting &&
        (example ? (
          <ExampleCode page={example} close={() => setExporting(false)} />
        ) : (
          <Export design={design} close={() => setExporting(false)} />
        ))}
      {modal && (
        <Details
          key={modal.item.slug}
          {...modal}
          {...settings}
          value={values[modal.item.slug]}
          onChange={(v) => update(modal.item, v)}
          close={() => {
            if (linkedPreview()) history.replaceState(null, '', '#components')
            setModal(undefined)
          }}
        />
      )}
      <div className="toast" role="status">
        {toast && (
          <>
            <AudioLines size={16} />
            {toast}
          </>
        )}
      </div>
    </Space>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
