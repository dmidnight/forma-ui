import { expect, test } from 'bun:test'
import { renderToString } from 'react-dom/server'
import ts from 'typescript'
import { catalog, categories, Demo, example, matchesCategory } from '../src/catalog'
import { Showcase } from '../src/kit/_showcase'
import { Orbit as SpaceOrbit } from '../src/kit/_space-kit'
import { Orbit } from '../src/kit/orbit'
import { RotaryKnob } from '../src/kit/rotary-knob'
import { ToggleSwitch } from '../src/kit/toggle-switch'
import { Stepper } from '../src/kit/stepper'

// The "All Components" list at https://ui.shadcn.com/docs/components, checked 2026-12-12.
const shadcn = `
  accordion alert alert-dialog aspect-ratio attachment avatar badge breadcrumb bubble button
  button-group calendar card carousel chart checkbox code-block collapsible combobox command
  context-menu data-table date-picker dialog direction drawer dropdown-menu empty field hover-card
  input input-group input-otp item kbd label marker menubar message message-scroller native-select
  navigation-menu pagination popover progress questionnaire radio-group resizable scroll-area select
  separator sheet sidebar skeleton slider spinner switch table tabs textarea toast toggle toggle-group
  tooltip trace typography
`
  .trim()
  .split(/\s+/)
const extraHardware = `
  linear-slider loader power-button progress-ring push-button rotary-knob segmented-control
  signal-meter stepper toggle-switch
`
  .trim()
  .split(/\s+/)
const extras = [...extraHardware, 'assistant', 'gravity', 'orbit']
const hardware = [...extraHardware, 'checkbox', 'radio-group']
const settings = { motion: false, accent: '#50b7ff' }

test('the catalog covers every shadcn component, ten additional controls, Gravity, Orbit and Assistant once', () => {
  expect(shadcn).toHaveLength(66)
  expect(extras).toHaveLength(13)
  const slugs = catalog.map((item) => item.slug)
  expect(slugs.sort()).toEqual([...shadcn, ...extras].sort())
  expect(new Set(slugs).size).toBe(79)
  expect(catalog.find((item) => item.slug === 'gravity')?.category).toBe('Layout')
  expect(catalog.find((item) => item.slug === 'assistant')?.category).toBe('Data')
  expect(
    catalog
      .filter((item) => matchesCategory(item, 'Hardware'))
      .map((item) => item.slug)
      .sort(),
  ).toEqual([...hardware].sort())
  for (const category of categories) {
    expect(catalog.some((item) => matchesCategory(item, category))).toBe(true)
  }
})

const semantics: Record<string, string> = {
  alert: 'role="status"',
  'alert-dialog': 'aria-haspopup="dialog"',
  assistant: 'role="log"',
  'button-group': 'role="toolbar"',
  calendar: 'role="grid"',
  chart: '<figure',
  checkbox: 'role="checkbox"',
  'code-block': '<code',
  combobox: 'role="combobox"',
  'data-table': 'type="search"',
  dialog: 'aria-haspopup="dialog"',
  field: '<label',
  kbd: '<kbd',
  label: '<label',
  menubar: 'role="menubar"',
  message: '<article',
  'message-scroller': 'role="log"',
  'native-select': '<select',
  orbit: 'aria-roledescription="carousel"',
  pagination: 'role="navigation"',
  progress: 'role="progressbar"',
  'radio-group': 'role="radiogroup"',
  resizable: 'role="separator"',
  'scroll-area': 'role="region"',
  separator: 'role="separator"',
  slider: 'role="slider"',
  spinner: 'role="status"',
  switch: 'role="switch"',
  table: '<th scope="col"',
  tabs: 'role="tablist"',
  textarea: '<textarea',
  toggle: 'aria-pressed=',
  tooltip: 'role="tooltip"',
  trace: 'aria-expanded=',
  typography: '<h1',
}

const transpiler = new Bun.Transpiler({ loader: 'tsx' })
for (const item of catalog) {
  test(`${item.name} renders on the server and exposes a matching JSX example`, () => {
    const markup = renderToString(<Demo item={item} {...settings} value={item.initial} onChange={() => {}} />)
    expect(categories).toContain(item.category)
    expect(item.help.trim()).not.toBe('')
    expect(markup).toContain('fm-')
    if (semantics[item.slug]) expect(markup).toContain(semantics[item.slug])
    if (['Inputs', 'Buttons', 'Navigation', 'Overlays'].includes(item.category)) {
      expect(markup).toContain('data-slot=')
      expect(markup).toMatch(/<(?:button|input|select|textarea|a)\b|tabindex="0"/)
    }

    const snippet = example(item, settings, item.initial)
    const name = item.name.replaceAll(' ', '')
    expect(snippet).toContain(`@/components/forma/${item.slug}`)
    expect(snippet).toContain(`<${name}`)
    expect(() => transpiler.transformSync(snippet)).not.toThrow()
    if (hardware.includes(item.slug)) {
      expect(markup).toContain(`aria-label="${item.name}"`)
      expect(markup).toContain('<canvas aria-hidden="true"')
      expect(markup).toContain(`fm-${item.slug}`)
      expect(snippet).toContain('motion={false}')
      expect(snippet).toContain(`accent="${settings.accent}"`)
    } else {
      expect(item.demo?.usage.trim()).toBeTruthy()
      const Example = item.demo!.render
      expect(renderToString(<Example />)).toContain('fm-')
    }
  })
}

test('all copied examples typecheck against the components they import', () => {
  // Keep each snippet in its own module so missing imports cannot be masked by other demos.
  const root = ts.sys.getCurrentDirectory()
  const examples = new Map(
    catalog.map((item) => [`${root}/src/example-${item.slug}.tsx`, example(item, settings, item.initial)]),
  )
  const options: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    types: ['react', 'react-dom'],
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    verbatimModuleSyntax: true,
    baseUrl: root,
    paths: { '@/components/forma/*': ['src/kit/*'] },
  }
  const host = ts.createCompilerHost(options)
  const read = host.getSourceFile
  host.getSourceFile = (path, language, ...rest) => {
    const source = examples.get(path)
    return source === undefined ? read(path, language, ...rest) : ts.createSourceFile(path, source, language)
  }
  const program = ts.createProgram([...examples.keys()], options, host)
  const errors = ts.getPreEmitDiagnostics(program)
  expect(ts.formatDiagnostics(errors, host)).toEqual('')
}, 30000)

test('Orbit works independently and through the space kit with or without a controlled index', () => {
  expect(SpaceOrbit).toBe(Orbit)
  const items = ['Venus', 'Earth', 'Mars'].map((label) => ({ label, content: <article>{label}</article> }))
  const front = (html: string) => html.match(/<section\b[^>]*data-front="true"[^>]*>/g)
  const standalone = renderToString(<Orbit label="Planets" items={items} defaultValue={1} />)
  expect(standalone).toContain('aria-label="Planets"')
  expect(standalone).toContain('Focus Planets')
  expect(standalone).toContain('tabindex="0"')
  expect(front(standalone)).toEqual([expect.stringContaining('aria-label="Earth"')])
  expect(standalone).not.toContain('fm-cosmos')
  const controlled = renderToString(
    <SpaceOrbit label="Planets" items={items} value={2} onValueChange={() => {}} fullScreen />,
  )
  expect(front(controlled)).toEqual([expect.stringContaining('aria-label="Mars"')])
})

test('Orbit handles empty and single-panel lists and hides distant panels from agents and keyboard users', () => {
  const items = ['Io', 'Europa', 'Ganymede', 'Callisto'].map((label) => ({
    label,
    icon: <i />,
    content: <button>{label}</button>,
  }))
  expect(renderToString(<Orbit label="Moons" items={[]} />)).toBe('')
  const single = renderToString(<Orbit label="Moons" items={items.slice(0, 1)} defaultValue={4} />)
  expect(single).toContain('data-front="true"')
  expect(single).not.toContain('fm-orbit-controls')
  const carousel = renderToString(<Orbit label="Moons" items={items} height={300} motion={false} />)
  expect(carousel).toContain('height:300px')
  expect(carousel).toContain('data-fm-motion="off"')
  expect(carousel).toMatch(/<button[^>]*aria-label="Focus Io"[^>]*aria-pressed="true"/)
  const hidden = carousel.match(/<section[^>]+aria-label="Ganymede"[^>]*>/)?.[0]
  expect(hidden).toContain('aria-hidden="true"')
  expect(hidden).toContain('data-agent-hidden')
  expect(hidden).toContain('inert')
})

test('both showcase pages render with the selected appearance and interactive controls', () => {
  for (const page of ['dashboard', 'website'] as const) {
    const markup = renderToString(<Showcase page={page} {...settings} />)
    expect(markup).toContain(`--fm-accent:${settings.accent}`)
    expect(markup).toContain('data-fm-motion="off"')
    expect(markup).toContain('<canvas')
    expect(markup).toContain('data-slot="button"')
    expect(markup).toContain(page === 'dashboard' ? 'data-slot="slider"' : 'data-slot="dialog-trigger"')
  }
})

test('initial values and limits are available before the renderer mounts', () => {
  const markup = renderToString(
    <>
      <RotaryKnob label="Gain" min={-6} max={6} defaultValue={-2} />
      <ToggleSwitch label="Monitor" defaultChecked />
      <Stepper label="Inputs" defaultValue={8} />
    </>,
  )
  expect(markup).toContain('type="range"')
  expect(markup).toContain('min="-6"')
  expect(markup).toContain('max="6"')
  expect(markup).toContain('value="-2"')
  expect(markup).toContain('role="switch"')
  expect(markup).toContain('aria-checked="true"')
  expect(markup).toContain('value="8"')
})
