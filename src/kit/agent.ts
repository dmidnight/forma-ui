'use client'

import {
  agentTools,
  createAgent,
  type AgentComponent,
  type AgentStep,
  type ObservedChange,
} from '@ui-sdk/core/agent'
import { elementOf } from '@ui-sdk/core/observe'

export type { AgentComponent, AgentStep }
export type KitAgent = ReturnType<typeof createKitAgent>

type Query = { text?: string; kind?: string; within?: string; from?: number }
type Action = { steps: AgentStep[] }
type Context = {
  registerTool(
    tool: {
      name: string
      description: string
      inputSchema: object
      annotations: Record<string, boolean>
      execute(input: unknown, options?: { signal?: AbortSignal }): Promise<unknown>
    },
    options: { signal: AbortSignal },
  ): void | Promise<void>
}

const maxSteps = 32
const descriptions: Record<string, string> = {
  snapshot: 'List visible UI controls in the toolkit, their state, choices and available actions.',
  query:
    'Search visible controls by text or component kind. Use within with an exact label or ref to list choices, and from to skip choices.',
  act: 'Use controls from snapshot by ref or exact unique label. Send steps such as {"steps":[{"ref":"Volume","action":"setValue","args":[42]}]}. Steps run in order and stop at the first failure. Read the new snapshot before retrying.',
}

function lookup(components: AgentComponent[], name: string) {
  const byRef = components.find((item) => item.ref === name)
  if (byRef) return byRef
  const byLabel = components.filter((item) => item.label === name)
  return byLabel.length === 1 ? byLabel[0] : undefined
}

/**
 * Mount once around a set of UI SDK controls and call dispose() on unmount.
 * Only include controls safe for an agent to operate. Mark exceptions with
 * data-agent-hidden or data-agent-confirm. No server or credentials required.
 */
export function createKitAgent(container: HTMLElement) {
  const lifetime = new AbortController()
  const registration = new AbortController()
  function inScope(ref: string) {
    const element = elementOf(ref)
    if (!element || lifetime.signal.aborted || !container.isConnected || !container.contains(element))
      return false
    // showModal() makes the background inert without setting an inert attribute.
    const doc = container.ownerDocument
    const modal = doc.activeElement?.closest('dialog:modal') ?? doc.querySelector('dialog:modal')
    return !modal || modal.contains(element)
  }
  const sdk = createAgent({ allow: (step) => !step.confirm && inScope(step.ref) })
  const visible = (item: AgentComponent) => !item.offPage && inScope(item.ref)
  const snapshot = () => sdk.snapshot().filter(visible)

  async function query(input: Query) {
    const { text, kind, within, from } = input ?? {}
    if ([text, kind, within].some((value) => value !== undefined && typeof value !== 'string'))
      return { error: 'Use text for text, kind and within.' }
    if (from !== undefined && (!Number.isSafeInteger(from) || from < 0))
      return { error: 'Use a nonnegative integer for from.' }
    const target = within ? lookup(snapshot(), within) : undefined
    if (within && !target) return { error: 'Use a visible ref or unique label from snapshot.' }
    // Omit the SDK's closed option. A read-only query must never open a tab.
    const result = await sdk.query({ text, kind, within: target?.ref, from })
    return Array.isArray(result) ? result.filter(visible) : result
  }

  async function act(input: Action, options?: { signal?: AbortSignal }) {
    const before = snapshot()
    const fail = (step: number, message: string) => ({
      ok: false,
      error: { step, message },
      steps: [],
      components: before,
    })
    if (!Array.isArray(input?.steps) || !input.steps.length || input.steps.length > maxSteps)
      return fail(0, `Send between 1 and ${maxSteps} steps.`)
    const steps: AgentStep[] = []
    for (const [index, step] of input.steps.entries()) {
      if (!step || typeof step.ref !== 'string' || typeof step.action !== 'string')
        return fail(index, 'Each step needs a ref and action.')
      if (step.args !== undefined && !Array.isArray(step.args))
        return fail(index, 'Supply arguments as an array.')
      const target = lookup(before, step.ref)
      if (!target) return fail(index, 'Use a visible ref or unique label from snapshot.')
      if (target.confirm) return fail(index, 'This control requires a person.')
      if (!target.actions.includes(step.action))
        return fail(index, 'Choose an available action from snapshot.')
      steps.push({ ref: target.ref, action: step.action, args: step.args })
    }
    const signal = options?.signal ? AbortSignal.any([lifetime.signal, options.signal]) : lifetime.signal
    const result = await sdk.act({ steps }, { signal })
    // The SDK reports values and changes across the whole document. Return
    // only completed refs and fresh state from the scoped controls.
    return {
      ok: result.ok,
      error: result.error,
      steps: result.steps.map(({ step, ref }) => ({ step, ref })),
      components: snapshot(),
    }
  }

  function subscribe(listener: (change: ObservedChange) => void) {
    if (lifetime.signal.aborted) return () => {}
    const stop = sdk.subscribe((change) => {
      if (inScope(change.ref)) listener(change)
    })
    lifetime.signal.addEventListener('abort', stop, { once: true })
    return () => {
      lifetime.signal.removeEventListener('abort', stop)
      stop()
    }
  }

  // The SDK's registerTools exposes the whole document. Reuse its schemas
  // with the same scoped methods used by local callers instead.
  let native = false
  async function register() {
    const { signal } = registration
    try {
      const context = (container.ownerDocument as Document & { modelContext?: Context }).modelContext
      if (!context?.registerTool) return false
      await Promise.all(
        agentTools.map(async ({ name, inputSchema }) => {
          const properties: Record<string, unknown> = { ...inputSchema.properties }
          delete properties.closed
          if (inputSchema.properties.steps) {
            properties.steps = { ...inputSchema.properties.steps, minItems: 1, maxItems: maxSteps }
          }
          return context.registerTool(
            {
              name,
              description: descriptions[name],
              inputSchema: { ...inputSchema, properties, additionalProperties: false },
              annotations: {
                readOnlyHint: name !== 'act',
                consequentialHint: name === 'act',
                untrustedContentHint: true,
              },
              async execute(input, options) {
                if (signal.aborted || options?.signal?.aborted) return { error: 'Tool cancelled.' }
                if (name === 'snapshot') return snapshot()
                if (name === 'query') return query(input as Query)
                return act(input as Action, options)
              },
            },
            { signal },
          )
        }),
      )
      native = !signal.aborted
      return native
    } catch {
      registration.abort()
      return false
    }
  }

  return {
    snapshot,
    query,
    act,
    subscribe,
    ready: register(),
    get native() {
      return native
    },
    dispose() {
      native = false
      lifetime.abort()
      registration.abort()
    },
  }
}
