import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Check, Copy, Rotate3d, RotateCcw, X } from 'lucide-react'
import { ViewAngle } from './kit/stage'
import {
  catalog,
  Demo,
  displayValue,
  example,
  install,
  registryPath,
  type Item,
  type Settings,
  type Value,
} from './catalog'

type Source = { path: string; content: string }

export function Code({ text, title }: { text: string; title?: string }) {
  const [feedback, setFeedback] = useState('')
  const pre = useRef<HTMLPreElement>(null)
  useEffect(() => {
    if (!feedback) return
    const timeout = setTimeout(() => setFeedback(''), 1800)
    return () => clearTimeout(timeout)
  }, [feedback])
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setFeedback('Copied')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(pre.current!)
      window.getSelection()?.removeAllRanges()
      window.getSelection()?.addRange(range)
      setFeedback('Selected')
    }
  }
  return (
    <div className="codeblock">
      {title && <div className="filename">{title}</div>}
      <button className="icon copy" aria-label={'Copy ' + (title || 'command')} onClick={copy} title="Copy">
        {feedback ? (
          <>
            <span role="status">{feedback}</span>
            <Check size={15} />
          </>
        ) : (
          <Copy size={15} />
        )}
      </button>
      <pre ref={pre} tabIndex={0}>
        <code>{text}</code>
      </pre>
    </div>
  )
}

export function GravityExamples() {
  return (
    <div className="gravity-examples">
      Try Gravity in <a href="#examples/pace">Pace shoes ↗</a> or <a href="#examples/away">Away trips ↗</a>
    </div>
  )
}

type DetailProps = Settings & {
  item: Item
  value: Value
  code: boolean
  onChange: (v: Value) => void
  close: () => void
}
export function Details({ item, value, code, onChange, close, ...settings }: DetailProps) {
  const [tab, setTab] = useState(code ? 'Usage' : 'Preview')
  const [key, reset] = useState(0)
  const [angle, setAngle] = useState(0)
  const [sources, setSources] = useState<Source[]>([])
  const [source, setSource] = useState(0)
  const [failed, setFailed] = useState(false)
  const modal = useRef<HTMLDialogElement>(null)
  const [visible, setVisible] = useState(false)

  useLayoutEffect(() => {
    const dialog = modal.current!
    dialog.showModal()
    // The slide track and projected panels need real dimensions on mount.
    setVisible(true)
    return () => dialog.close()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetch(registryPath(item.slug), { signal: controller.signal })
      .then((response) => response.json())
      .then((item) => setSources(item.files))
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => controller.abort()
  }, [item])

  return (
    <dialog
      className={tab === 'Preview' ? 'detail-dialog ' + item.slug + '-detail' : 'detail-dialog'}
      ref={modal}
      aria-labelledby="detail-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="detail">
        <div className="row">
          <h2 id="detail-title">{item.name}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X size={20} />
          </button>
        </div>
        <div className="subtabs">
          {['Preview', 'Usage', 'Source'].map((t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
        {tab === 'Preview' && (
          <>
            <div className={item.demo ? 'preview large new-preview' : 'preview large'}>
              <ViewAngle value={angle}>
                <div className="model">
                  {visible && <Demo key={key} item={item} value={value} onChange={onChange} {...settings} />}
                </div>
              </ViewAngle>
              <output>{displayValue(item, value)}</output>
              <button
                className="icon expand"
                title="Reset preview"
                aria-label="Reset preview"
                onClick={() => {
                  onChange(item.initial)
                  setAngle(0)
                  reset((v) => v + 1)
                }}
              >
                <RotateCcw size={16} />
              </button>
            </div>
            {!['orbit', 'gravity', 'assistant'].includes(item.slug) && (
              <div className="detail-options">
                <label>
                  <Rotate3d size={16} />
                  Rotation
                  <input
                    type="range"
                    min="-35"
                    max="35"
                    value={angle}
                    onChange={(e) => setAngle(+e.target.value)}
                  />
                  <span>{angle}°</span>
                </label>
                {!item.demo && item.category === 'Feedback' && item.slug !== 'loader' && (
                  <label>
                    Value
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={Number(value)}
                      onChange={(e) => onChange(+e.target.value)}
                    />
                  </label>
                )}
              </div>
            )}
            <p>
              {item.help} {item.slug === 'orbit' && <a href="#studio">Open Studio ↗</a>}
              {item.slug === 'carousel' && <a href="#components/preview/orbit">Try Orbit in 3D ↗</a>}
              {item.slug === 'assistant' && <a href="#studio/assistant">Chat in Studio ↗</a>}
            </p>
            {item.slug === 'gravity' && <GravityExamples />}
          </>
        )}
        {tab === 'Usage' && (
          <>
            <p>Run this in your React project with shadcn configured.</p>
            <Code text={install(item.slug)} />
            <Code title="Example.tsx" text={example(item, settings, value)} />
            {item.slug === 'gravity' && (
              <>
                <p>
                  Give each item a unique <code>id</code> and three weights in the order of the top,
                  lower left and lower right labels. Use <code>onValueChange</code> for the selected ID
                  and <code>onWeightsChange</code> for the current mix. To place the triangle separately,
                  pass one <code>useGravity</code> result to both <code>GravityPad</code> and{' '}
                  <code>GravityField</code>.
                </p>
                <GravityExamples />
              </>
            )}
            {item.slug === 'assistant' && (
              <p>
                Connect a model by passing an async <code>respond(prompt, history, signal)</code> callback.
                Validate your server’s reply, then use <code>renderUI</code> to map its data to local
                components. Install <a href={registryPath('forma-space')}>the spatial kit</a> for the complete music
                demo.
              </p>
            )}
            {item.slug === 'orbit' && (
              <p>
                Each item accepts a unique label and any React content. Set <code>fullScreen</code> for the
                Studio layout. Supply an icon on each of up to six panels to get the Studio dock. To control
                the index, pass <code>value</code> and <code>onValueChange</code>.
              </p>
            )}
            <p>Change the import path to match your components alias.</p>
          </>
        )}
        {tab === 'Source' &&
          (sources.length ? (
            <>
              <select
                aria-label="Source file"
                value={source}
                onChange={(e) => setSource(Number(e.target.value))}
              >
                {sources.map((file, i) => (
                  <option key={file.path} value={i}>
                    {file.path.replace('src/kit/', '')}
                  </option>
                ))}
              </select>
              <Code text={sources[source].content} title={sources[source].path.split('/').pop()} />
            </>
          ) : (
            <p>
              {failed
                ? 'Unable to load this component’s source. Reload the page to try again.'
                : 'Loading source…'}
            </p>
          ))}
      </div>
    </dialog>
  )
}

const agentExample = `"use client"

import { useEffect, useRef } from "react"
import { RotaryKnob } from "@/components/forma/rotary-knob"
import { createKitAgent } from "@/components/forma/agent"

export function Mixer() {
  const region = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const agent = createKitAgent(region.current!)
    return () => agent.dispose()
  }, [])

  return (
    <div ref={region}>
      <RotaryKnob label="Volume" defaultValue={68} />
    </div>
  )
}`

export function Guide() {
  const [slug, setSlug] = useState('rotary-knob')
  const item = catalog.find((i) => i.slug === slug)!
  return (
    <section className="guide">
      <div className="heading">
        <h1>Getting started</h1>
        <p>
          Preview all {catalog.length} components in <a href="#studio/all">Studio</a>. Try a theme on the{' '}
          <a href="#studio/dashboard">dashboard</a> or <a href="#studio/website">website</a>, then use Get
          code to bring the theme and editable components into your project.
        </p>
      </div>
      <h2>1. Set up shadcn</h2>
      <p>
        Run this once from a project with Bun and TypeScript. Skip it if you already have a components.json
        file.
      </p>
      <Code text="bunx --bun shadcn@latest init" />
      <h2>2. Add a component</h2>
      <p>
        Install directly from the <a href={registryPath('registry')}>Forma UI registry</a> on GitHub Pages.
        Each item includes React source, styles and supporting modules. For a group of components, open
        Get code and choose Components.
      </p>
      <select value={slug} onChange={(e) => setSlug(e.target.value)} aria-label="Choose component">
        {catalog.map((i) => (
          <option key={i.slug} value={i.slug}>
            {i.name}
          </option>
        ))}
      </select>
      <Code text={install(slug)} />
      <Code title="Example.tsx" text={example(item, { accent: '#ff621c', motion: true }, item.initial)} />
      <p>
        Use the components alias from your project in the import. Give interactive controls unique labels so
        screen readers and agents can identify them.
      </p>
      <h2>3. Customize the controls</h2>
      <p>
        Use <a href="#studio">Studio</a> to export CSS variables for a whole theme. Hardware controls also
        accept a hex <code>accent</code>. Set <code>motion=&#123;false&#125;</code> on hardware to disable
        easing and tilt. System reduced motion takes precedence. Use <code>value</code> and{' '}
        <code>onValueChange</code> for numeric and choice inputs, or <code>checked</code> and{' '}
        <code>onCheckedChange</code> for binary inputs.
      </p>
      <p>
        Card and Aspect Ratio tilt with pointer movement. For precise controls inside a card, use{' '}
        <code>tilt=&#123;false&#125;</code>. The Card package also exports <code>Depth</code> so you can apply
        the same rotation to your own content.
      </p>
      <h2>4. Build a spatial page</h2>
      <p>
        Use <a href="#components/preview/gravity">Gravity</a> to turn three preferences into an interactive
        homepage. Drag the point toward a corner to bring close matches forward, or select an item directly.
        Try the <a href="#examples/pace">Pace shoe store</a> and <a href="#examples/away">Away trip finder</a>.
        Each has its own install command under <strong>App source</strong>.
      </p>
      <Code text={install('gravity')} />
      <p>
        <a href="#studio">Studio</a> and the <a href="#components/orbit">component orbit</a> use the same
        Three.js scene. Install <a href="#components/preview/orbit">Orbit</a> on its own to embed a 3D
        carousel, or use the entire scene below. Drag horizontally to rotate, drag vertically to change the
        viewing angle, or use the left and right arrow keys. Each panel is live, including the panels on
        either side on desktop.
      </p>
      <Code text={install('forma-space')} />
      <Code
        title="Scene.tsx"
        text={`"use client"

import { useState } from "react"
import { Space, Orbit } from "@/components/forma/_space-kit"
import { Card } from "@/components/forma/card"
import { Slider } from "@/components/forma/slider"

export default function Scene() {
  const [focus, setFocus] = useState(1)
  const panels = ["Bass", "Volume", "Treble"].map(label => ({
    label,
    content: (
      <Card title={label} tilt={false}>
        <Slider label={label} defaultValue={50} />
      </Card>
    )
  }))
  return (
    <Space>
      <Orbit fullScreen label="channel" items={panels} value={focus}
        onValueChange={setFocus} />
    </Space>
  )
}`}
      />
      <p>
        Use unique panel labels. Set <code>width</code> in CSS pixels on each item, or supply an
        <code> icon </code> for a compact dock of up to six panels. For a scrollable layout, wrap your cards
        in <code>Wall</code>. To install this site's player, open Get code and select Space.
      </p>
      <h2>5. Connect an agent</h2>
      <p>
        Install the optional bridge and the rotary knob for this example. Mount one bridge per page around the
        controls you want to expose.
      </p>
      <Code text={install('forma-agent', 'rotary-knob')} />
      <Code title="Mixer.tsx" text={agentExample} />
      <p>
        The bridge exposes <code>snapshot</code>, <code>query</code> and <code>act</code> to browsers with{' '}
        <code>document.modelContext</code>. Test the same methods locally in the{' '}
        <a href="#webmcp">WebMCP inspector</a>. No model or API key is required.
      </p>
      <p>
        Keep sensitive actions outside the agent region. Use <code>data-agent-hidden</code> to exclude a
        subtree. The bridge declines actions marked <code>data-agent-confirm</code>.
      </p>
      <p>
        <a href="https://ui-sdk.dev/docs/agents" target="_blank" rel="noreferrer">
          Vercel UI SDK documentation ↗
        </a>{' '}
        ·{' '}
        <a href="https://developer.chrome.com/docs/ai/webmcp" target="_blank" rel="noreferrer">
          Chrome WebMCP setup ↗
        </a>
      </p>
    </section>
  )
}
