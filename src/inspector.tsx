import { useEffect, useRef, useState } from 'react'
import { Play, RefreshCw, Terminal } from 'lucide-react'
import { elementOf } from '@ui-sdk/core/observe'
import type { AgentComponent, KitAgent } from './kit/agent'
import type { Item, Value } from './catalog'
import { Code } from './panels'

const tools = ['act', 'query', 'snapshot'] as const
type Tool = (typeof tools)[number]
type Target = { control: AgentComponent; title: string; address: string; options: string[] }

function targets(controls: AgentComponent[]) {
  const labels = new Map<string, number>()
  for (const { label } of controls) if (label) labels.set(label, (labels.get(label) ?? 0) + 1)
  return controls.map((control): Target => {
    const { ref, component, label, items } = control
    const card = elementOf(ref)?.closest<HTMLElement>('[data-fm-component]')
    const group = card?.dataset.fmComponent
    const unique = label && labels.get(label) === 1 && !/^c\d+$/.test(label)
    const text = label || component
    const title = group && group !== text ? group + ' · ' + text : text
    // Toggle groups expose the member keys separately from the group itself.
    const options =
      component === 'toggle' && Array.isArray(control.value)
        ? controls.flatMap((child) =>
            child.label &&
            child.actions.includes('setPressed') &&
            card?.contains(elementOf(child.ref) ?? null)
              ? [child.label]
              : [],
          )
        : (items?.map((item) => item.value) ?? [])
    return {
      control,
      options,
      title: unique ? title : title + ' (' + ref + ')',
      address: unique ? label : ref,
    }
  })
}

function argumentsFor({ control, options }: Target, action: string) {
  const { component, value, buttons, page } = control
  const current = Array.isArray(value) ? value : [value]
  const next = options.find((key) => !current.includes(key)) ?? options[0]
  switch (action) {
    case 'setPage':
      return [page === 1 ? 2 : 1]
    case 'setPlaying':
      return [!control.playing]
    case 'setOpen':
      return [!control.open]
    case 'setChecked':
      return [!control.checked]
    case 'setPressed':
      return [!control.pressed]
    case 'setLayout':
      return [
        [
          (control.layout as number[])?.[0] === 65 ? 35 : 65,
          (control.layout as number[])?.[0] === 65 ? 65 : 35,
        ],
      ]
    case 'collapse':
    case 'expand':
      return [0]
    case 'press':
      return buttons?.length ? [buttons[0]] : []
    case 'close':
      return component === 'accordion' ? [current[0] ?? next] : []
    case 'toggle':
    case 'open':
    case 'run':
      return next ? [next] : []
    case 'setQuery':
      return [String(next ?? '').slice(0, 3)]
    case 'setPages':
      return [[]]
    case 'setSnapPoint':
      return [null]
    case 'setMonth': {
      const [year, month] = String(control.month).split('-').map(Number)
      return [new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 7)]
    }
    case 'setValue': {
      if (component === 'otp-input') return ['123456']
      if (value === '[redacted]') return ['']
      if (next !== undefined) return [Array.isArray(value) ? [next] : next]
      if (component === 'calendar' || component === 'date-picker') {
        const month = String(control.month)
        return [month + (value === month + '-18' ? '-11' : '-18')]
      }
      if (typeof value === 'number' || component === 'number-input') {
        const min = Number(control.min ?? 0)
        const max = Number(control.max ?? 100)
        const step = Number(control.step ?? 1)
        const fraction = value === 35 ? 0.7 : 0.35
        return [min + Math.round(((max - min) * fraction) / step) * step]
      }
      if (control.label?.startsWith('Filter ')) return ['Luna']
      return [value === 'Orbit' ? 'Solar' : 'Orbit']
    }
    default:
      return []
  }
}

function example(tool: Tool, target: Target | undefined, action: string) {
  if (tool === 'snapshot' || !target) return '{}'
  const { address, control } = target
  if (tool === 'query') {
    const query =
      control.items || control.more
        ? { within: address }
        : control.label
          ? { text: control.label }
          : { kind: control.component }
    return JSON.stringify(query, null, 2)
  }
  const args = argumentsFor(target, action)
  const params = args.length ? ',\n    "args": ' + JSON.stringify(args) : ''
  return (
    '{\n  "steps": [{\n    "ref": ' +
    JSON.stringify(address) +
    ',\n    "action": ' +
    JSON.stringify(action) +
    params +
    '\n  }]\n}'
  )
}

export function AgentPanel({
  agent,
  items,
  values,
}: {
  agent: KitAgent
  items: Item[]
  values: Record<string, Value>
}) {
  const [native, setNative] = useState(agent.native)
  const [list, setList] = useState<Target[]>([])
  const [selection, setSelection] = useState('')
  const [method, setMethod] = useState('')
  const [mode, setMode] = useState<Tool>('act')
  const [draft, setDraft] = useState<{ key: string; input: string }>()
  const [result, setResult] = useState('')
  const [running, setRunning] = useState(false)
  const panel = useRef<HTMLElement>(null)
  const active = useRef<AbortController | null>(null)
  const schedule = useRef<() => void>(() => {})
  const scope = items.map((item) => item.slug).join(',')

  useEffect(() => {
    let mounted = true
    let timer: number | undefined
    const refresh = () => {
      timer = undefined
      setList(targets(agent.snapshot()))
    }
    schedule.current = () => {
      timer ??= window.setTimeout(refresh, 90)
    }
    const stop = agent.subscribe(schedule.current)
    const observer = new MutationObserver(schedule.current)
    const gallery = panel.current?.parentElement?.querySelector('.gallery')
    if (gallery)
      observer.observe(gallery, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['disabled', 'aria-disabled', 'aria-label', 'data-agent-hidden'],
      })
    agent.ready.then((ready) => {
      if (mounted) setNative(ready)
    })
    refresh()
    setDraft(undefined)
    setResult('')
    setRunning(false)
    return () => {
      mounted = false
      stop()
      observer.disconnect()
      window.clearTimeout(timer)
      active.current?.abort()
      active.current = null
    }
  }, [agent, scope])

  useEffect(() => schedule.current(), [values])

  const available = list.filter(
    ({ control }) => control.actions.length && !control.confirm && !control.disabled,
  )
  const tool = mode === 'act' && !available.length ? 'snapshot' : mode
  const choices = tool === 'act' ? available : list
  const target =
    choices.find(({ control }) => control.ref === selection) ??
    choices.find(({ control }) => control.label === 'Rotary Knob') ??
    choices[0]
  const actions = target?.control.actions ?? []
  const action = actions.includes(method)
    ? method
    : actions.includes('setValue')
      ? 'setValue'
      : (actions[0] ?? '')
  const key = [tool, target?.control.ref, action].join(':')
  const input = draft?.key === key ? draft.input : example(tool, target, action)

  function reset() {
    setDraft(undefined)
    setResult('')
    setMethod('')
  }

  async function run() {
    if (active.current) return
    const controller = new AbortController()
    active.current = controller
    setRunning(true)
    try {
      const data = JSON.parse(input)
      if (!data || Array.isArray(data) || typeof data !== 'object') throw Error('Enter a JSON object.')
      const output =
        tool === 'snapshot'
          ? agent.snapshot()
          : tool === 'query'
            ? await agent.query(data)
            : await agent.act(data, { signal: controller.signal })
      if (!controller.signal.aborted) setResult(JSON.stringify(output, null, 2))
    } catch (error) {
      if (!controller.signal.aborted)
        setResult(
          JSON.stringify({ error: error instanceof Error ? error.message : 'Invalid input.' }, null, 2),
        )
    } finally {
      if (active.current === controller) {
        active.current = null
        setRunning(false)
        schedule.current()
      }
    }
  }

  return (
    <aside ref={panel} className="agent-panel">
      <div className="row">
        <h2>
          <Terminal size={18} /> Inspector
        </h2>
        <span className={native ? 'native' : ''}>{native ? 'WebMCP active' : 'Local SDK'}</span>
      </div>
      <p>
        {native
          ? 'Browser tools registered. Run calls below or use a connected agent.'
          : 'Native WebMCP is unavailable here. Run the same tools locally through Vercel UI SDK.'}
      </p>
      <div className="subtabs">
        {tools.map((t) => (
          <button
            key={t}
            aria-pressed={t === tool}
            disabled={running || (t === 'act' && !available.length)}
            onClick={() => {
              reset()
              setMode(t)
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {tool !== 'snapshot' && (
        <>
          {target && (
            <select
              value={target.control.ref}
              aria-label="Target control"
              disabled={running}
              onChange={(e) => {
                reset()
                setSelection(e.target.value)
              }}
            >
              {choices.map(({ control, title }) => (
                <option key={control.ref} value={control.ref}>
                  {title}
                </option>
              ))}
            </select>
          )}
          {tool === 'act' && actions.length > 1 && (
            <select
              value={action}
              aria-label="Target action"
              disabled={running}
              onChange={(e) => {
                reset()
                setMethod(e.target.value)
              }}
            >
              {actions.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          )}
          {target?.control.component === 'otp-input' && (
            <p>Use sample digits only. The SDK masks the code in responses.</p>
          )}
          <textarea
            spellCheck={false}
            aria-label="Tool input"
            disabled={running}
            rows={tool === 'act' ? 7 : 3}
            value={input}
            onChange={(e) => {
              setResult('')
              setDraft({ key, input: e.target.value })
            }}
          />
        </>
      )}
      <button className="btn primary" onClick={run} disabled={running}>
        <Play size={14} />
        {running ? 'Running…' : 'Run ' + tool}
      </button>
      <div className="response">
        <div className="row" aria-live="polite">
          {result ? 'Last result' : tool !== 'snapshot' && target ? 'Live state' : list.length + ' controls'}
          {result ? (
            <button onClick={() => setResult('')}>Clear</button>
          ) : (
            <button
              className="icon"
              title="Refresh controls"
              aria-label="Refresh controls"
              onClick={() => schedule.current()}
            >
              <RefreshCw size={14} />
            </button>
          )}
        </div>
        {result ? (
          <Code text={result} />
        ) : tool !== 'snapshot' && target ? (
          <Code text={JSON.stringify(target.control, null, 2)} />
        ) : (
          <p>Snapshot lists the live SDK controls in this gallery, their state and available actions.</p>
        )}
      </div>
    </aside>
  )
}
