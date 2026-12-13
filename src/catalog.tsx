import { forms } from './demos/forms'
import { display } from './demos/display'
import { navigation } from './demos/navigation'
import { layout } from './demos/layout'
import { Depth } from './kit/_depth'
import { useContext } from 'react'
import { ViewAngle } from './kit/stage'
import type { DemoEntry } from './demos/types'
import { RotaryKnob } from './kit/rotary-knob'
import { ToggleSwitch } from './kit/toggle-switch'
import { PushButton } from './kit/push-button'
import { LinearSlider } from './kit/linear-slider'
import { ProgressRing } from './kit/progress-ring'
import { SegmentedControl } from './kit/segmented-control'
import { Stepper } from './kit/stepper'
import { PowerButton } from './kit/power-button'
import { SignalMeter } from './kit/signal-meter'
import { Checkbox } from './kit/checkbox'
import { Loader } from './kit/loader'
import { RadioGroup } from './kit/radio-group'
import pkg from '../package.json' with { type: 'json' }

export type Value = boolean | number | string
export const categories = [
  'All',
  'Inputs',
  'Buttons',
  'Navigation',
  'Overlays',
  'Data',
  'Feedback',
  'Layout',
  'Hardware',
] as const
export type Category = (typeof categories)[number]
export type Item = {
  slug: string
  name: string
  category: Exclude<Category, 'All'>
  initial: Value
  help: string
  demo?: DemoEntry
  options?: readonly [string, string, string]
}

const hardware: Item[] = [
  {
    slug: 'rotary-knob',
    name: 'Rotary Knob',
    category: 'Inputs',
    initial: 68,
    help: 'Drag up or down, click a tick, or use the arrow keys. Home and End move to the limits.',
  },
  {
    slug: 'toggle-switch',
    name: 'Toggle Switch',
    category: 'Inputs',
    initial: true,
    help: 'Click the switch or press Space to slide the thumb between on and off.',
  },
  {
    slug: 'push-button',
    name: 'Push Button',
    category: 'Buttons',
    initial: 0,
    help: 'Click or press Enter or Space to trigger an action. The demo counts each press.',
  },
  {
    slug: 'linear-slider',
    name: 'Linear Slider',
    category: 'Inputs',
    initial: 62,
    help: 'Drag the handle, click the track, or use the arrow keys to adjust the value.',
  },
  {
    slug: 'progress-ring',
    name: 'Progress Ring',
    category: 'Feedback',
    initial: 72,
    help: 'Display task completion as a percentage. Move the demo slider to update the ring.',
  },
  {
    slug: 'segmented-control',
    name: 'Segmented Control',
    category: 'Inputs',
    initial: 'Grid',
    options: ['Grid', 'List', 'Layers'],
    help: 'Choose a view or use the arrow keys to move between Grid, List and Layers.',
  },
  {
    slug: 'stepper',
    name: 'Stepper',
    category: 'Inputs',
    initial: 12,
    help: 'Use the plus and minus keys, type a number, or press the up and down arrows.',
  },
  {
    slug: 'power-button',
    name: 'Power Button',
    category: 'Buttons',
    initial: true,
    help: 'Click or press Space to switch the latched button on and off.',
  },
  {
    slug: 'signal-meter',
    name: 'Signal Meter',
    category: 'Feedback',
    initial: 80,
    help: 'Show a signal from 0 to 100. Move the demo slider to adjust the measurement.',
  },
  {
    slug: 'checkbox',
    name: 'Checkbox',
    category: 'Inputs',
    initial: true,
    help: 'Click or press Space to change the checked state.',
  },
  {
    slug: 'loader',
    name: 'Loader',
    category: 'Feedback',
    initial: 0,
    help: 'Show indeterminate progress while waiting for an operation to finish. Respects reduced motion.',
  },
  {
    slug: 'radio-group',
    name: 'Radio Group',
    category: 'Inputs',
    initial: 'Medium',
    options: ['Low', 'Medium', 'High'],
    help: 'Choose Low, Medium or High from left to right. Use the arrow keys to move the selection.',
  },
]

const groups: Partial<Record<Category, string>> = {
  Inputs:
    'calendar combobox date-picker field input input-group input-otp label native-select questionnaire select slider switch textarea',
  Buttons: 'button button-group toggle toggle-group',
  Navigation: 'breadcrumb command dropdown-menu menubar navigation-menu pagination sidebar tabs',
  Overlays: 'alert-dialog context-menu dialog drawer hover-card popover sheet toast tooltip',
  Data: 'assistant attachment avatar badge bubble chart code-block data-table item kbd marker message message-scroller table trace',
  Feedback: 'alert empty progress skeleton spinner',
  Layout:
    'accordion aspect-ratio card carousel orbit gravity collapsible direction resizable scroll-area separator typography',
}

const entries = { ...forms, ...display, ...navigation, ...layout }
const extra: Item[] = Object.entries(entries).map(([slug, demo]) => {
  const category = categories.find((c) => groups[c]?.split(' ').includes(slug)) as Item['category']
  const name = slug
    .split('-')
    .map((word) => (word === 'otp' ? 'OTP' : word[0].toUpperCase() + word.slice(1)))
    .join(' ')
  return { slug, name, category, initial: 0, help: demo.help, demo }
})
const featured = [
  'rotary-knob',
  'button',
  'orbit',
  'gravity',
  'assistant',
  'card',
  'tabs',
  'toggle-switch',
  'chart',
  'input',
  'slider',
  'push-button',
  'accordion',
  'calendar',
  'data-table',
]
const order = (i: Item) => (featured.includes(i.slug) ? featured.indexOf(i.slug) : 100)
export const catalog = [...hardware, ...extra].sort(
  (a, b) => order(a) - order(b) || a.name.localeCompare(b.name),
)
export const matchesCategory = (item: Item, category: Category) =>
  category === 'All' || (category === 'Hardware' ? !item.demo : item.category === category)
export type Settings = { accent: string; motion: boolean; depth?: number }
type DemoProps = Settings & { item: Item; value: Value; onChange: (v: Value) => void }
export function Demo({ item, value, onChange, depth, ...settings }: DemoProps) {
  const angle = useContext(ViewAngle)
  if (item.demo) {
    const Example = item.demo.render
    const overlay =
      item.category === 'Overlays' ||
      ['date-picker', 'combobox', 'select', 'menubar', 'navigation-menu', 'dropdown-menu'].includes(item.slug)
    const body = <Example motion={settings.motion} depth={depth} />
    if (['orbit', 'gravity', 'assistant'].includes(item.slug))
      return <div className="demo-shell">{body}</div>
    if ((overlay || ['card', 'aspect-ratio'].includes(item.slug)) && angle === 0)
      return <div className="demo-shell">{body}</div>
    return (
      <Depth angle={angle} className="demo-shell">
        {body}
      </Depth>
    )
  }
  const common = { label: item.name, ...settings }
  const numeric = { ...common, value: Number(value), onValueChange: onChange }
  const binary = { ...common, checked: !!value, onCheckedChange: onChange }
  const select = { ...common, value: String(value), options: item.options!, onValueChange: onChange }
  switch (item.slug) {
    case 'rotary-knob':
      return <RotaryKnob {...numeric} />
    case 'toggle-switch':
      return <ToggleSwitch {...binary} />
    case 'push-button':
      return <PushButton {...common} onClick={() => onChange(Number(value) + 1)} />
    case 'linear-slider':
      return <LinearSlider {...numeric} />
    case 'progress-ring':
      return <ProgressRing {...common} value={Number(value)} />
    case 'segmented-control':
      return <SegmentedControl {...select} />
    case 'stepper':
      return <Stepper {...numeric} />
    case 'power-button':
      return <PowerButton {...binary} />
    case 'signal-meter':
      return <SignalMeter {...common} value={Number(value)} />
    case 'checkbox':
      return <Checkbox {...binary} />
    case 'loader':
      return <Loader {...common} />
    case 'radio-group':
      return <RadioGroup {...select} />
  }
}

export function displayValue(item: Item, value: Value) {
  if (item.demo) return ''
  if (item.slug === 'loader') return 'Loading'
  if (item.slug === 'push-button') return String(value) + (value === 1 ? ' press' : ' presses')
  if (item.slug === 'checkbox') return value ? 'Checked' : 'Unchecked'
  if (typeof value === 'boolean') return value ? 'On' : 'Off'
  if (typeof value === 'number' && item.slug !== 'stepper') return value + '%'
  return String(value)
}

// Inspect the registry beside the current build, but always copy portable install URLs.
export const registryPath = (slug: string) => `./r/${slug}.json`

export function install(...slugs: string[]) {
  const urls = slugs.map((slug) => new URL(registryPath(slug), pkg.homepage).href)
  return 'bunx --bun shadcn@latest add ' + urls.join(slugs.length > 2 ? ' \\\n  ' : ' ')
}

export function example(item: Item, settings: Settings, value: Value) {
  const name = item.name.replaceAll(' ', '')
  if (item.demo) {
    return [
      '"use client"',
      '',
      'import { ' + name + ' } from "@/components/forma/' + item.slug + '"',
      '',
      'export function Example() {',
      '  return (',
      '    ' + item.demo.usage,
      '  )',
      '}',
    ].join('\n')
  }
  const lines = ['label="' + item.name + '"']
  if (item.options) lines.push('options={' + JSON.stringify(item.options) + '}')
  if (item.slug === 'push-button') lines.push('onClick={() => console.log("Pressed")}')
  else if (typeof value === 'boolean') lines.push('defaultChecked={' + value + '}')
  else if (item.slug !== 'loader')
    lines.push((item.category === 'Feedback' ? 'value' : 'defaultValue') + '={' + JSON.stringify(value) + '}')
  if (settings.accent !== '#ff621c') lines.push('accent="' + settings.accent + '"')
  if (!settings.motion) lines.push('motion={false}')
  return [
    '"use client"',
    '',
    'import { ' + name + ' } from "@/components/forma/' + item.slug + '"',
    '',
    'export function Example() {',
    '  return (',
    '    <' + name,
    ...lines.map((prop) => '      ' + prop),
    '    />',
    '  )',
    '}',
  ].join('\n')
}
