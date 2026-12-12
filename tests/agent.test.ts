import { expect, test } from 'bun:test'
import { createKitAgent } from '../src/kit/agent'

type Tool = {
  name: string
  annotations: { readOnlyHint: boolean }
  inputSchema: { properties: Record<string, unknown> }
  execute(input: unknown, options?: { signal: AbortSignal }): Promise<unknown>
}

// Exercise WebMCP registration against a stand-in for the browser registry.
// No components are mounted in Bun, so the real UI SDK snapshot is empty.
function fixture(deny?: string) {
  const tools = new Map<string, Tool>()
  const modelContext = {
    async registerTool(tool: Tool, { signal }: { signal: AbortSignal }) {
      if (tool.name === deny) throw new Error('Tool name already taken')
      tools.set(tool.name, tool)
      signal.addEventListener('abort', () => tools.delete(tool.name))
    },
  }
  const container = { ownerDocument: { modelContext }, isConnected: true } as unknown as HTMLElement
  return { tools, bridge: createKitAgent(container) }
}

test('a browser without WebMCP can still run the local bridge', async () => {
  const bridge = createKitAgent({ ownerDocument: {} } as HTMLElement)
  expect(await bridge.ready).toBe(false)
  expect(bridge.native).toBe(false)
  expect(bridge.snapshot()).toEqual([])
  expect((await bridge.act({ steps: [] })).ok).toBe(false)
  bridge.dispose()
})

test('registration, validation and cleanup use the same scoped bridge', async () => {
  const { bridge, tools } = fixture()
  expect(await bridge.ready).toBe(true)
  expect(bridge.native).toBe(true)
  expect([...tools.keys()].sort()).toEqual(['act', 'query', 'snapshot'])
  const snapshot = tools.get('snapshot')!
  const act = tools.get('act')!
  const query = tools.get('query')!
  expect(snapshot.annotations.readOnlyHint).toBe(true)
  expect(act.annotations.readOnlyHint).toBe(false)
  expect(query.annotations.readOnlyHint).toBe(true)
  expect(query.inputSchema.properties).not.toHaveProperty('closed')
  expect(await query.execute({ kind: 'switch' })).toEqual([])
  expect(await query.execute({ within: 'Outside' })).toHaveProperty('error')
  expect(await query.execute({ from: -1 })).toHaveProperty('error')
  expect(await act.execute({ steps: [{ ref: 'Gain', action: 'setValue', args: 35 }] })).toMatchObject({
    ok: false,
    error: { message: 'Supply arguments as an array.' },
  })
  expect(await snapshot.execute({})).toEqual(bridge.snapshot())
  const input = { steps: [{ ref: 'Outside', action: 'press' }] }
  const result = await bridge.act(input)
  expect(result.ok).toBe(false)
  expect(result.steps).toEqual([])
  expect(await act.execute(input)).toEqual(result)
  expect(await act.execute(input, { signal: AbortSignal.abort() })).toEqual({ error: 'Tool cancelled.' })
  bridge.dispose()
  bridge.dispose()
  expect(bridge.native).toBe(false)
  expect(tools.size).toBe(0)
  expect(await snapshot.execute({})).toEqual({ error: 'Tool cancelled.' })
})

test('failed registration removes partial tools and preserves local operation', async () => {
  const { bridge, tools } = fixture('query')
  expect(await bridge.ready).toBe(false)
  expect(tools.size).toBe(0)
  expect(bridge.snapshot()).toEqual([])
  bridge.dispose()
})

test('unmount before registration finishes cannot resurrect tools', async () => {
  const { bridge, tools } = fixture()
  bridge.dispose()
  expect(await bridge.ready).toBe(false)
  expect(tools.size).toBe(0)
})
