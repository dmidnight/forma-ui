import { expect, test } from 'bun:test'
import { buildRegistry, readSources } from '../scripts/registry.mjs'
import { catalog, install, matchesCategory, registryPath } from '../src/catalog'
import pkg from '../package.json' with { type: 'json' }

const sources = await readSources()
const { items, index } = buildRegistry(sources)

test('source previews and Bun install commands resolve under the GitHub Pages project path', async () => {
  const site = 'https://dmidnight.github.io/forma-ui/'
  expect(pkg.homepage).toBe(site)
  expect(index.homepage).toBe(Bun.env.FORMA_HOMEPAGE || site)
  const html = await Bun.file('index.html').text()
  for (const asset of ['app.js', 'app.css', 'forma.svg']) expect(html).toContain(`"./${asset}"`)
  for (const { name } of items) {
    const url = `${site}r/${name}.json`
    expect(new URL(registryPath(name), site + '#components').href).toBe(url)
    expect(install(name)).toBe(`bunx --bun shadcn@latest add ${url}`)
  }
  expect(install('rotary-knob', 'forma-agent')).toBe(
    `bunx --bun shadcn@latest add ${site}r/rotary-knob.json ${site}r/forma-agent.json`,
  )
  const all = install(...catalog.map(({ slug }) => slug))
  expect(all.split(site).length - 1).toBe(catalog.length)
})

test('the registry contains exactly the catalog, agent bridge and six installable blocks', () => {
  const controls = items.filter((item) => item.type === 'registry:component')
  expect(controls.map((item) => item.name).sort()).toEqual(catalog.map((item) => item.slug).sort())
  expect(controls).toHaveLength(79)
  expect(items).toHaveLength(86)
  const space = items.find((item) => item.name === 'forma-space')
  expect(space.type).toBe('registry:block')
  const included = space.files.map((file) => file.path)
  for (const name of [
    '_space.tsx',
    'assistant.tsx',
    'orbit.tsx',
    '_wall.tsx',
    '_cosmos.ts',
    '_instruments.tsx',
    '_showcase.tsx',
    '_space.css',
  ])
    expect(included).toContain('src/kit/' + name)
  expect(index.items.map((item) => item.name)).toEqual(items.map((item) => item.name))
  const agent = items.find((item) => item.name === 'forma-agent')
  expect(agent.type).toBe('registry:lib')
  expect(agent.files.map((f) => f.target)).toEqual(['@components/forma/agent.ts'])
  expect(agent.dependencies).toEqual([`@ui-sdk/core@${pkg.dependencies['@ui-sdk/core']}`])
  const showcase = items.find((item) => item.name === 'forma-showcase')
  expect(showcase.type).toBe('registry:block')
  const files = showcase.files.map((file) => file.path)
  for (const file of ['_showcase.tsx', '_showcase.css', '_audio.ts', '_art.tsx', 'card.tsx', 'stage.tsx']) {
    expect(files).toContain(`src/kit/${file}`)
  }
})

test('Gravity installs alone and each discovery app ships its own copy with the same source', () => {
  const gravity = items.find((item) => item.name === 'gravity')
  expect(gravity.type).toBe('registry:component')
  expect(gravity.files[0].target).toBe('@components/forma/gravity.tsx')
  expect(gravity.dependencies).toContain(`three@${pkg.dependencies.three}`)
  const targets = gravity.files.map((file) => file.target)
  for (const app of ['pace', 'away']) {
    const block = items.find((item) => item.name === 'forma-' + app)
    expect(block.type).toBe('registry:block')
    expect(block.files[0].target).toBe(`@components/forma/_${app}.tsx`)
    if (app === 'pace') expect(block.files[0].content).toContain(new URL('pace/', index.homepage).href)
    expect(targets).not.toContain(block.files[0].target)
    const files = new Map(block.files.map((file) => [file.path, file.content]))
    for (const { path, content } of gravity.files) expect(files.get(path)).toBe(content)
  }
})

test('the operator and bitcoin blocks install their own entry points and the historical data is local', () => {
  const operator = items.find((item) => item.name === 'forma-operator')
  expect(operator.type).toBe('registry:block')
  expect(operator.files[0].target).toBe('@components/forma/_operator.tsx')
  const bitcoin = items.find((item) => item.name === 'forma-bitcoin')
  expect(bitcoin.type).toBe('registry:block')
  expect(bitcoin.files[0].target).toBe('@components/forma/_investing.tsx')
  expect(bitcoin.files.map((file) => file.target)).toContain('@components/forma/_btc-usd.ts')
})

test('Assistant installs independently of the space scene and showcase', () => {
  const assistant = items.find((item) => item.name === 'assistant')
  expect(assistant.type).toBe('registry:component')
  expect(assistant.files[0].target).toBe('@components/forma/assistant.tsx')
  const paths = assistant.files.map((file) => file.path)
  for (const name of ['_space-kit.tsx', '_space.tsx', '_cosmos.ts', '_instruments.tsx', '_showcase.tsx']) {
    expect(paths).not.toContain(`src/kit/${name}`)
  }
})

test('Orbit installs as a Three.js component without the space scene or showcase', () => {
  const orbit = items.find((item) => item.name === 'orbit')
  expect(orbit.type).toBe('registry:component')
  expect(orbit.files[0].target).toBe('@components/forma/orbit.tsx')
  expect(orbit.dependencies).toContain(`three@${pkg.dependencies.three}`)
  const paths = orbit.files.map((file) => file.path)
  expect(paths).toContain('src/kit/orbit.css')
  for (const name of [
    '_space-kit.tsx',
    '_space.tsx',
    '_wall.tsx',
    '_cosmos.ts',
    '_instruments.tsx',
    '_showcase.tsx',
  ]) {
    expect(paths).not.toContain(`src/kit/${name}`)
  }
})

test('each item installs the current source below the configured components alias', () => {
  const dependencies = { ...pkg.dependencies, ...pkg.devDependencies }
  for (const item of items) {
    const paths = item.files.map((file) => file.path)
    expect(new Set(paths).size).toBe(paths.length)
    for (const file of item.files) {
      const relative = file.path.replace(/^src\/kit\//, '')
      expect(file.target).toBe(`@components/forma/${relative}`)
      expect(file.content).toBeTruthy()
      expect(file.content).toEqual(sources.get(relative))
    }
    for (const dependency of [...item.dependencies, ...item.devDependencies]) {
      const id = dependency.slice(0, dependency.lastIndexOf('@'))
      expect(dependencies[id]).toBeDefined()
      expect(dependency).toBe(`${id}@${dependencies[id]}`)
    }
    if (item.dependencies.includes(`three@${pkg.dependencies.three}`)) {
      expect(item.devDependencies).toContain(`@types/three@${pkg.devDependencies['@types/three']}`)
    }
  }
})

test('hardware includes its Three.js model and renderer, other controls carry themed surfaces', () => {
  for (const component of catalog) {
    const item = items.find((entry) => entry.name === component.slug)
    const paths = item.files.map((file) => file.path)
    expect(paths[0]).toBe(`src/kit/${component.slug}.tsx`)
    expect(item.dependencies).toContain(`@ui-sdk/core@${pkg.dependencies['@ui-sdk/core']}`)
    if (matchesCategory(component, 'Hardware')) {
      for (const file of [`models/${component.slug}.ts`, 'stage.tsx', 'studio.ts', 'controls.css']) {
        expect(paths).toContain(`src/kit/${file}`)
      }
      expect(item.dependencies).toContain(`three@${pkg.dependencies.three}`)
      expect(item.dependencies).toContain(`@ui-sdk/react@${pkg.dependencies['@ui-sdk/react']}`)
    } else {
      expect(paths).toContain('src/kit/surfaces.css')
      expect(paths.filter((path) => path.endsWith('.css')).length).toBeGreaterThan(1)
    }
  }
})

const fixture = new Map([
  ['agent.ts', 'import { createAgent } from "@ui-sdk/core/agent"'],
  [
    'knob.tsx',
    `'use client'
    import { Slider } from '@ui-sdk/react/slider'
    import { useRef } from 'react'
    import { Stage } from './stage'
    export { Knob } from './models/knob'`,
  ],
  ['stage.tsx', 'import "./kit.css"; import type { Layout } from "./_types"'],
  ['kit.css', '@import "@ui-sdk/core/layer.css";'],
  ['_types.ts', 'export type Layout = number'],
  ['_other.tsx', 'import "lucide-react"'],
  ['models/knob.ts', 'import "three/addons/controls/OrbitControls.js"; import "../stage"'],
])

test('each item carries only its own sources and pinned dependencies', () => {
  const { items, index } = buildRegistry(fixture)
  expect(items.map((i) => i.name)).toEqual(['forma-agent', 'knob'])
  const [agent, knob] = items
  expect(agent.files.map((f) => f.target)).toEqual(['@components/forma/agent.ts'])
  expect(agent.dependencies).toEqual([`@ui-sdk/core@${pkg.dependencies['@ui-sdk/core']}`])
  expect(agent.devDependencies).toEqual([])
  expect(knob.files.map((f) => f.target).sort()).toEqual([
    '@components/forma/_types.ts',
    '@components/forma/kit.css',
    '@components/forma/knob.tsx',
    '@components/forma/models/knob.ts',
    '@components/forma/stage.tsx',
  ])
  expect(knob.files[0].content).toEqual(fixture.get('knob.tsx'))
  expect(knob.dependencies).toEqual(
    ['@ui-sdk/core', '@ui-sdk/react', 'three'].map((name) => `${name}@${pkg.dependencies[name]}`),
  )
  expect(knob.devDependencies).toEqual([`@types/three@${pkg.devDependencies['@types/three']}`])
  expect(index.items[1].files[0]).not.toHaveProperty('content')
})

test('build fails on missing or out-of-kit imports', () => {
  const files = new Map(fixture)
  files.set('models/knob.ts', 'import "../../outside"')
  expect(() => buildRegistry(files)).toThrow('Unresolved kit import "../../outside" in models/knob.ts')
})
