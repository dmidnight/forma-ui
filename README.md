# Forma UI

Forma UI is an editable React 19 toolkit for building tactile websites. Its 79 components include the 66 names in the [shadcn component directory](https://ui.shadcn.com/docs/components), ten additional hardware controls, Orbit, Gravity and Assistant. The components have their own typed props. [Vercel UI SDK](https://ui-sdk.dev/docs/agents) powers interactive primitives, keyboard behavior and agent actions. Distribution uses the [shadcn registry](https://ui.shadcn.com/docs/registry) format.

[Live Studio](https://dmidnight.github.io/forma-ui/) · [Components](https://dmidnight.github.io/forma-ui/#components) · [Examples](https://dmidnight.github.io/forma-ui/#examples) · [Docs](https://dmidnight.github.io/forma-ui/#docs) · [Registry](https://dmidnight.github.io/forma-ui/r/registry.json)

## Install with Bun

In a React 19 and TypeScript project, run `bunx --bun shadcn@latest init` first if the project has no `components.json`. Then install the rotary knob and optional WebMCP bridge from the [public registry](https://dmidnight.github.io/forma-ui/r/registry.json).

```sh
bunx --bun shadcn@latest add https://dmidnight.github.io/forma-ui/r/rotary-knob.json https://dmidnight.github.io/forma-ui/r/forma-agent.json
```

To install another component, open its **Usage** tab in the [catalog](https://dmidnight.github.io/forma-ui/#components) and copy the command. Pass multiple URLs in one command so the CLI deduplicates shared files. Review any overwrite prompts if you've edited shared files locally.

The CLI adds the source to a `forma/` folder under your components directory. Use your project's components alias in imports. Components work without a model, account or API key.

```tsx
"use client"

import { useEffect, useRef, useState } from "react"
import { createKitAgent } from "@/components/forma/agent"
import { RotaryKnob } from "@/components/forma/rotary-knob"

export function Mixer() {
  const panel = useRef<HTMLDivElement>(null)
  const [gain, setGain] = useState(68)

  useEffect(() => {
    const agent = createKitAgent(panel.current!)
    return () => agent.dispose()
  }, [])

  return (
    <div ref={panel}>
      <RotaryKnob label="Gain" value={gain} onValueChange={setGain} />
      <output>{gain}%</output>
    </div>
  )
}
```

## Explore the gallery

Open [Studio](https://dmidnight.github.io/forma-ui/) and drag left or right to orbit the six live panels. Drag vertically to change elevation, or use the arrow keys and dock to focus a panel. Press **Customize** for materials, accent colors, type, depth, corner radius and motion. Your design persists locally. The **Spatial view** menu opens the other layouts.

- [Astra](https://dmidnight.github.io/forma-ui/#studio/assistant) opens the Assistant panel. Ask for a playlist, try **Tune my mix** or enter “Set volume to 35%”. The reply offers live controls. You choose when to start audio or apply a change.
- [Component orbit](https://dmidnight.github.io/forma-ui/#components/orbit) brings the entire catalog into the scene. Jump by name, narrow it to a category or use the arrows to rotate through it. The expand and source buttons on each panel open the same details as the catalog.
- [Dashboard](https://dmidnight.github.io/forma-ui/#studio/dashboard) combines a working mixer and player with forms, a calendar, preferences, a chart and a searchable library. Press Play for locally synthesized audio. The listening history uses sample data. Playlists and scheduled sessions live in the demo and never contact a server.
- [Website](https://dmidnight.github.io/forma-ui/#studio/website) applies the same design to a music landing page. Playback continues between these two views.
- [All components](https://dmidnight.github.io/forma-ui/#studio/all) puts the full collection beside the theme editor. Open **Get code** to download the theme CSS, copy the install command for one category or all 79 components, or install both showcases together.
- [Components](https://dmidnight.github.io/forma-ui/#components) supports search and filtering. Expand a demo to adjust its rotation. **Usage** gives an installation command and minimal React example. **Source** includes each editable file.

## Explore the example apps

Open [Examples](https://dmidnight.github.io/forma-ui/#examples) to try four editable apps. Select **Full screen** to explore a homepage, press Escape to return and select **App source** for the Bun install command, React entry point and source files.

- [Pace](https://dmidnight.github.io/forma-ui/#examples/pace) installs as `forma-pace` and exports `Pace`. Drag between Trail, Road and Everyday to find shoes. The installed demo loads product images from Forma UI on GitHub Pages. To host them yourself, copy [the images](https://github.com/dmidnight/forma-ui/tree/main/public/pace) to your public assets and update `artRoot` in `_pace.tsx`.
- [Away](https://dmidnight.github.io/forma-ui/#examples/away) installs as `forma-away` and exports `Away`. Blend Beach, Culture and Adventure to explore destinations, read a three-day itinerary and save favorites in your browser. Trips are examples and no booking is made.
- [Operator CRM](https://dmidnight.github.io/forma-ui/#examples/operator) installs as `forma-operator` and exports `OperatorDesk`. Press the power button, then **Answer**. **Hold** pauses the call timer and transcript. **Use reply** adds the suggested response to the transcript. After the call, add the follow-up to the notes and save them to see them under **Recent**. The queue cycles through three fictional customers. The call and AI prompts are scripted locally. Notes and history last until you leave the example.
- **Test audio** works independently of call availability on HTTPS or localhost. Adjust mic gain or speaker volume by dragging a dial vertically or using the arrow keys. **Test speaker** plays two tones. **Test microphone** requests access to the default input and shows its level for up to 30 seconds. Closing the test or hiding the tab stops capture. Audio stays local and is never recorded. The WebMCP bridge requires a person to start either test.
- [Bitcoin DCA](https://dmidnight.github.io/forma-ui/#examples/bitcoin) installs as `forma-bitcoin` and exports `BitcoinDCA`. Set a recurring dollar amount, an interval in days and an initial deposit. The first buy includes the deposit. Each period starts a fresh simulation. The cyan line tracks cumulative cash spent. The orange line marks the BTC held to each day's USD close. Hover, touch or use the arrow keys on the chart to inspect a day. **Export CSV** downloads the purchase count, holdings, cost and value for each day.

The simulation bundles 1,096 daily BTC-USD closes from [Coinbase Exchange](https://docs.cdp.coinbase.com/api-reference/exchange-api/rest-api/products/get-product-candles) for 2023–2025 in UTC. It excludes fees and taxes and places no orders. Run `bun scripts/btc-usd.ts --check` to compare the saved prices with the exchange. Omit `--check` to regenerate the file.

## Gravity

[Gravity](https://dmidnight.github.io/forma-ui/#components/preview/gravity) brings the closest match to the foreground as a visitor blends three preferences. Drag the point, press a corner label, or focus the triangle and use the arrow keys. Hold Shift for larger steps. Home resets the selection. Pick an item directly or use the left and right arrows in the field to browse the collection.

```sh
bunx --bun shadcn@latest add https://dmidnight.github.io/forma-ui/r/gravity.json
```

```tsx
"use client"

import { Gravity, type GravityItem } from "@/components/forma/gravity"

const items = [
  { id: "ridge", label: "Ridge", weights: [8, 1, 1] },
  { id: "dash", label: "Dash", weights: [1, 8, 1] },
  { id: "loop", label: "Loop", weights: [1, 2, 7] }
] satisfies GravityItem[]

export function ShoeFinder() {
  return (
    <Gravity
      label="Running shoes"
      axes={["Trail", "Road", "Everyday"]}
      items={items}
      defaultWeights={[6, 2, 2]}
      renderItem={(item, active) => <span style={{ fontWeight: active ? 700 : 400 }}>{item.label}</span>}
    />
  )
}
```

Use a unique `id` and a descriptive `label` for each item. Weights are relative, ordered top, bottom left and bottom right. Gravity normalizes each triple and shows the selected item with up to four alternatives. The field wraps each result in a button, so keep interactive controls outside `renderItem`. For controlled state use `value` and `onValueChange` for the selected ID, or `weights` and `onWeightsChange` for the blend.

For a custom layout, pass the same `useGravity({ items })` result to the `gravity` prop on `GravityPad` and `GravityField`. Both examples use this shared state to update the surrounding page. Read `gravity.active` when the collection is populated and call `gravity.select(id)`, `gravity.setWeights(weights)` or `gravity.reset()` to change it.

## Assistant

The [Studio assistant](https://dmidnight.github.io/forma-ui/#studio/assistant) is a local music demo with an example conversation. It uses rules to choose typed replies from the Orbit FM library and sample listening history. It does not send prompts to a model or store a conversation after you leave Studio. Rotating between panels keeps the chat alive.

Try **Make a playlist**, **Tune my mix**, **My stats**, “Something faster”, “Set the bass to 60%” or “Show echo”. The track buttons, preset buttons, sliders and echo switch share state with Player, Mixer and Settings. The reset icon restores the example conversation and leaves the audio settings alone.

Install the [Assistant component](https://dmidnight.github.io/forma-ui/#components/preview/assistant) to bring your own replies. The complete music integration ships in `forma-space`.

```sh
bunx --bun shadcn@latest add https://dmidnight.github.io/forma-ui/r/assistant.json
```

```tsx
"use client"

import { Assistant } from "@/components/forma/assistant"

export function Chat() {
  return (
    <Assistant
      description="Local demo"
      suggestions={["Show tempo", "Show volume"]}
      respond={prompt => {
        const tempo = /tempo/i.test(prompt)
        return {
          text: tempo ? "Set the tempo in BPM." : "Choose a volume.",
          ui: { label: tempo ? "Tempo" : "Volume", max: tempo ? 180 : 100 }
        }
      }}
      renderUI={({ label, max }) => <input type="range" aria-label={label} max={max} />}
    />
  )
}
```

For a live model, supply an async `respond(prompt, history, signal)` callback. It receives the new prompt separately from earlier messages and an abort signal for Stop, Reset and unmount. Call your own backend and return a validated `{ text, ui? }` object. Map the structured `ui` data to trusted local components in `renderUI`. The latest reply exposes its controls to the optional agent bridge. Previous replies stay available to people scrolling back through the chat.

## Orbit

[Orbit](https://dmidnight.github.io/forma-ui/#components/preview/orbit) is the Three.js carousel used in Studio and in the catalog's orbit view. The standalone package accepts live React panels. The original [Carousel](https://dmidnight.github.io/forma-ui/#components/preview/carousel) is also available for horizontal slides.

```sh
bunx --bun shadcn@latest add https://dmidnight.github.io/forma-ui/r/orbit.json
```

```tsx
"use client"

import { Orbit } from "@/components/forma/orbit"

export function Channels() {
  const items = ["Bass", "Volume", "Treble"].map(label => ({
    label,
    width: 280,
    content: (
      <label className="fm-panel" style={{ display: "grid", padding: 30, gap: 24 }}>
        {label}
        <input type="range" defaultValue={50} />
      </label>
    )
  }))
  return <Orbit label="Channels" items={items} defaultValue={1} height={340} />
}
```

Drag, swipe, click a neighboring panel or focus the carousel and use the arrow keys. Panel controls remain interactive. Set `data-orbit-still` on custom drag handles. Embedded carousels leave vertical scrolling to the page. Each has its own keyboard and gesture scope.

Use unique panel labels and supply an optional `icon` for each of up to six panels to enable the Studio dock. Longer collections or items without icons use a selector. For external state pass `value` and `onValueChange` instead of `defaultValue`. All indices start at zero. Use `depth` from 0 to 1 and `motion={false}` to tune the presentation. Use `fullScreen` for the Studio layout.

## Spatial layouts

Install the same primitives used to build this site in a shadcn project.

```sh
bunx --bun shadcn@latest add https://dmidnight.github.io/forma-ui/r/forma-space.json
```

```tsx
"use client"

import { Space, Instruments } from "@/components/forma/_space-kit"

export default function Studio() {
  const theme = { accent: "#ff702f", depth: 0.84, motion: true }
  return <Space {...theme}><Instruments {...theme} /></Space>
}
```

Use a zero body margin for the full viewport. **Get code → Theme** supplies the CSS variables. The [guide](https://dmidnight.github.io/forma-ui/#docs) includes a custom panel example.

- `Space` supplies the shared WebGL environment. Set `away` to pull the camera toward the planet and dim it behind another route. The canvas fallback uses a static planet texture when WebGL2 is unavailable.
- `Orbit` projects live DOM panels through a Three.js perspective camera. In full-screen mode, the camera also steers the surrounding `Space`.
- `Wall` projects the children of your CSS grid onto a shallow curved surface. It accounts for scroll position and respects reduced motion.
- `Instruments` adds the assistant to the player, mixer, queue, listening chart and preferences from `Showcase`. Use its `renderPanels` callback on `Showcase` to compose another layout from those controls.

## Website components

Try a complete composition with the following command in a clean shadcn project.

```sh
bunx --bun shadcn@latest add https://dmidnight.github.io/forma-ui/r/forma-showcase.json
```

```tsx
"use client"

import { Showcase } from "@/components/forma/_showcase"

export default function App() {
  return <Showcase page="website" accent="#aa89ff" />
}
```

Change `page` to `"dashboard"` for the mixer. Load the CSS from **Get code → Theme** in your app's global stylesheet. Supply Geist or Geist Mono separately if selected. Use a dark background for the showcase. The main theme variables are `--fm-panel`, `--fm-edge`, `--fm-well`, `--fm-accent`, `--fm-ink`, `--fm-font`, `--fm-radius`, `--fm-motion` and `--fm-depth` (0 to 1).

The website components keep text and interactive elements in the DOM. They use layered surfaces, moving highlights and CSS transforms for depth. Card and Aspect Ratio use Three.js quaternion interpolation for pointer tilt. Install Card and import `Depth` from `@/components/forma/card` to give other content the same treatment. Use `<Card tilt={false}>` for dense forms or precise controls. Hardware controls and the procedural planet use separate shared Three.js renderers.

## Hardware controls

Each hardware component requires an accessible `label`. Optional shared props include `accent` (six-digit hex color), `className`, and `motion` (boolean). The system reduced-motion preference disables automatic animation even when motion is enabled. Interactive controls support `disabled`.

| Registry item | React export | Principal props and behavior |
| --- | --- | --- |
| rotary-knob | RotaryKnob | Numeric range, vertical drag, angular click and arrow keys |
| linear-slider | LinearSlider | Numeric range, horizontal drag and arrow keys |
| stepper | Stepper | Number input, decrement and increment buttons |
| toggle-switch | ToggleSwitch | Binary switch with a sliding metal thumb |
| power-button | PowerButton | Binary toggle with a lit power symbol |
| checkbox | Checkbox | Binary checkbox with a rotating check mark |
| push-button | PushButton | Momentary `onClick` action. Set `legend="Esc"` for a custom keycap |
| segmented-control | SegmentedControl | Three short `options`. Grid, List and Layers use matching icons |
| radio-group | RadioGroup | Three short `options` with a single selection |
| progress-ring | ProgressRing | Read-only percentage from `value` between 0 and 100 |
| signal-meter | SignalMeter | Read-only level from `value` between 0 and 100 |
| loader | Loader | Indeterminate progress with an orbiting light |

Numeric controls take `min`, `max` and `step`. Numeric and choice inputs support `value` with `onValueChange`, or `defaultValue`. Binary inputs support `checked` with `onCheckedChange`, or `defaultChecked`. Each choice group expects three distinct string options. Use the selected string as its value.

## Agent access

Mount a single bridge around the controls an agent can operate. It uses the [UI SDK agent API](https://ui-sdk.dev/docs/agents/connect-an-agent/webmcp) and registers three tools on `document.modelContext` when the browser offers it. The [inspector](https://dmidnight.github.io/forma-ui/#webmcp) can call the same scoped methods locally in any supported browser. Check `await agent.ready` for native registration. See [Chrome setup](https://developer.chrome.com/docs/ai/webmcp) for browser requirements.

- `agent.snapshot()` lists the current controls, values, refs and allowed actions.
- `await agent.query({ kind: "slider" })` searches controls. Use `within` with an exact label or ref to read choices.
- `await agent.act({ steps: [{ ref: "Gain", action: "setValue", args: [42] }] })` changes the same state used by pointer and keyboard input. Use unique labels or the refs from a fresh snapshot.

The bridge checks the target and action of every step against the initial snapshot. It accepts up to 32 steps. Calls can partially succeed if an earlier action changes the state required by a later one. Inspect the resulting state before retrying. Use `data-agent-hidden` to exclude a subtree. The bridge refuses actions on controls marked `data-agent-confirm`. Keep private or consequential controls outside the exposed container. The gallery suspends access while a preview dialog is open. No remote MCP server is included.

## Run the gallery locally

Use Bun 1.4.5 from the project directory.

```sh
bun install --frozen-lockfile
bun run dev
```

Open [the local gallery](http://127.0.0.1:5173/). Set `PORT` to change the port. Refresh the page to see edits. Run `bun run registry` after editing the kit to refresh the downloadable files, or restart the development server.

## Implementation and checks

- `src/kit/` contains the wrappers, CSS, scene renderers, model definitions and scoped agent adapter. Hardware uses projected canvas faces if WebGL2 is unavailable. Planet artwork also has a simplified fallback. Rendering starts on the client.
- `src/catalog.tsx` and `src/demos/` connect the gallery to component props and install examples. The registry generator discovers each public component in `src/kit/` and follows its local imports.
- `bun tests/consumer.mjs` needs network access. It installs Assistant, Gravity, Orbit, the showcase, the spatial kit and all four example apps independently in temporary projects, then installs all 86 registry entries and checks their files, imports, usage examples and browser bundle.
- `bun test` checks server rendering, example syntax, the registry, and bridge lifecycle. See [the native browser smoke test](tests/webmcp.md) for tool registration and actions.
- `bun run build` runs strict type checking, writes the registry to `public/r/`, and bundles the static site into `dist/`.

## GitHub Pages

Pushes to `main` in [dmidnight/forma-ui](https://github.com/dmidnight/forma-ui) trigger a Bun build. GitHub Pages publishes the [gallery](https://dmidnight.github.io/forma-ui/) and serves each registry item at `https://dmidnight.github.io/forma-ui/r/{name}.json`.
