// Run explicitly with `bun tests/consumer.mjs`. This test needs npm registry access.
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import pkg from '../package.json' with { type: 'json' }
import { buildRegistry, readSources } from '../scripts/registry.mjs'
import { catalog, example } from '../src/catalog'

const { items } = buildRegistry(await readSources())
const entries = new Map(items.map((item) => [`/r/${item.name}.json`, item]))
const components = items.filter((item) => item.type === 'registry:component')
const showcase = '/r/forma-showcase.json'
const space = '/r/forma-space.json'
const orbit = '/r/orbit.json'
const blocks = [
  { name: 'forma-pace', module: '_pace', component: 'Pace' },
  { name: 'forma-away', module: '_away', component: 'Away' },
  { name: 'forma-operator', module: '_operator', component: 'OperatorDesk' },
  { name: 'forma-bitcoin', module: '_investing', component: 'BitcoinDCA' },
]
if (
  components.length !== 79 ||
  entries.size !== 86 ||
  !blocks.every(({ name }) => entries.has(`/r/${name}.json`)) ||
  !['/r/forma-agent.json', '/r/assistant.json', '/r/gravity.json', showcase, space, orbit].every((path) =>
    entries.has(path),
  )
) {
  throw new Error(
    'Expected 79 components including Gravity, Assistant and Orbit plus six blocks and the agent bridge.',
  )
}

const root = await mkdtemp(`${tmpdir()}/forma-consumer-`)
const server = Bun.serve({
  hostname: '127.0.0.1',
  port: 0,
  fetch(request) {
    const item = entries.get(new URL(request.url).pathname)
    return item ? Response.json(item) : new Response('Unknown item', { status: 404 })
  },
})

// Give every install its own manifest, node_modules and source tree. Only caches are shared.
async function createConsumer(name, paths) {
  const cwd = `${root}/${name}`
  async function run(...cmd) {
    const proc = Bun.spawn(cmd, {
      cwd,
      env: {
        ...Bun.env,
        HOME: `${root}/home`,
        BUN_INSTALL: `${root}/home/.bun`,
        BUN_INSTALL_CACHE_DIR: `${root}/cache`,
        TMPDIR: `${root}/tmp`,
        XDG_CONFIG_HOME: `${root}/home/.config`,
        XDG_CACHE_HOME: `${root}/cache`,
      },
      stdin: 'ignore',
      stdout: 'inherit',
      stderr: 'inherit',
    })
    if ((await proc.exited) !== 0) throw new Error(`${cmd[0]} ${cmd[1]} failed`)
  }

  const { react, 'react-dom': dom } = pkg.dependencies
  const { typescript, '@types/react': reactTypes, '@types/react-dom': domTypes } = pkg.devDependencies
  await Bun.write(
    `${cwd}/package.json`,
    JSON.stringify({
      name: 'forma-consumer',
      private: true,
      type: 'module',
      packageManager: `bun@${Bun.version}`,
      dependencies: { react, 'react-dom': dom },
      devDependencies: { typescript, '@types/react': reactTypes, '@types/react-dom': domTypes },
    }),
  )
  await Bun.write(
    `${cwd}/tsconfig.json`,
    JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        lib: ['ES2022', 'DOM', 'DOM.Iterable'],
        module: 'ESNext',
        moduleResolution: 'Bundler',
        jsx: 'react-jsx',
        strict: true,
        noEmit: true,
        skipLibCheck: true,
        verbatimModuleSyntax: true,
        baseUrl: '.',
        paths: { '@/*': ['./src/*'] },
      },
      include: ['src'],
    }),
  )
  await Bun.write(
    `${cwd}/components.json`,
    JSON.stringify({
      style: 'new-york',
      rsc: false,
      tsx: true,
      tailwind: { config: '', css: 'src/index.css', baseColor: 'slate', cssVariables: true },
      aliases: {
        components: '@/widgets',
        ui: '@/widgets/ui',
        lib: '@/lib',
        hooks: '@/hooks',
        utils: '@/lib/utils',
      },
    }),
  )
  await Bun.write(`${cwd}/src/index.css`, '')
  await run('bun', 'install')
  const urls = paths.map((path) => new URL(path, server.url).href)
  await run('bunx', '--bun', 'shadcn@latest', 'add', ...urls, '-y', '--silent')
  return { cwd, run }
}

async function testOrbit() {
  const { cwd, run } = await createConsumer('orbit', [orbit])
  await Bun.write(
    `${cwd}/src/planets.tsx`,
    `
    import { Orbit, type OrbitItem } from '@/widgets/forma/orbit'
    const planets = [
      { label: 'Venus', content: <article>Morning star</article> },
      { label: 'Earth', content: <article>Home planet</article> },
      { label: 'Mars', content: <article>Red planet</article> },
    ] as const satisfies readonly OrbitItem[]
    export function Planets() {
      return <Orbit label="Planets" items={planets} defaultValue={1} />
    }
  `,
  )
  await Bun.write(
    `${cwd}/src/render.tsx`,
    `
    import { renderToString } from 'react-dom/server'
    import { Planets } from './planets'
    const html = renderToString(<Planets />)
    if (!html.includes('aria-roledescription="carousel"') || !html.includes('Home planet') ||
        !html.includes('Focus Planets')) throw new Error('Missing standalone carousel or controls')
    if (!html.match(/<section[^>]*data-front="true"[^>]*>/)?.[0].includes('aria-label="Earth"'))
      throw new Error('Orbit did not apply defaultValue')
    console.log('Rendered standalone Orbit with defaultValue and no icons')
  `,
  )
  await run('bun', '--bun', 'tsc', '--noEmit')
  await run('bun', 'src/render.tsx')
  await run('bun', 'build', 'src/planets.tsx', '--target', 'browser', '--outdir', 'dist')
}

async function testShowcase() {
  const { cwd, run } = await createConsumer('showcase', [showcase])
  await Bun.write(
    `${cwd}/src/showcase.tsx`,
    `
    import { renderToString } from 'react-dom/server'
    import { Showcase } from '@/widgets/forma/_showcase'
    for (const page of ['dashboard', 'website'] as const) {
      const html = renderToString(<Showcase page={page} />)
      if (!html.includes('<canvas')) throw new Error('Missing canvas in ' + page)
      console.log('Rendered', page, 'on the server')
    }
  `,
  )
  await run('bun', '--bun', 'tsc', '--noEmit')
  await run('bun', 'src/showcase.tsx')
}

async function testSpace() {
  const { cwd, run } = await createConsumer('space', [space])
  await Bun.write(
    `${cwd}/src/space.tsx`,
    `
    import { renderToString } from 'react-dom/server'
    import { Space, Instruments, Orbit, Wall } from '@/widgets/forma/_space-kit'
    const demo = renderToString(<Space><Instruments /></Space>)
    if (!demo.includes('fm-cosmos') || !demo.includes('Focus Mixer')) throw new Error('Missing spatial scene')
    if (!demo.includes('Focus Assistant')) throw new Error('Missing Assistant panel in the spatial scene')
    const custom = renderToString(<Space>
      <Orbit items={['Left','Center','Right'].map(label => ({ label, content: <div>{label}</div> }))}
        value={1} onValueChange={()=>{}} label="Rooms" />
      <Wall><div>Tile</div></Wall>
    </Space>)
    if (!custom.includes('fm-wall') || !custom.includes('Focus Rooms')) throw new Error('Missing surfaces')
    console.log('Rendered standalone spatial scene, custom orbit and wall')
  `,
  )
  await run('bun', '--bun', 'tsc', '--noEmit')
  await run('bun', 'src/space.tsx')
}

async function testCatalogSnippet(slug, markers) {
  const { cwd, run } = await createConsumer(slug, [`/r/${slug}.json`])
  const item = catalog.find((entry) => entry.slug === slug)
  const snippet = example(item, { accent: '#ff702f', motion: true }, item.initial)
  await Bun.write(`${cwd}/src/demo.tsx`, snippet.replace('@/components/', '@/widgets/'))
  await Bun.write(
    `${cwd}/src/render.tsx`,
    `
    import { renderToString } from 'react-dom/server'
    import { Example } from './demo'
    const html = renderToString(<Example />)
    for (const marker of ${JSON.stringify(markers)}) {
      if (!html.includes(marker)) throw new Error('Missing ' + marker + ' in standalone ${slug}')
    }
    console.log('Rendered standalone ${item.name} from the catalog example')
  `,
  )
  await run('bun', '--bun', 'tsc', '--noEmit')
  await run('bun', 'src/render.tsx')
  await run('bun', 'build', 'src/demo.tsx', '--target', 'browser', '--outdir', 'dist')
}

async function testBlock({ name, module, component }) {
  const { cwd, run } = await createConsumer(name, [`/r/${name}.json`])
  await Bun.write(
    `${cwd}/src/demo.tsx`,
    `
    import { ${component} } from '@/widgets/forma/${module}'
    export function Demo() {
      return <${component} />
    }
  `,
  )
  await Bun.write(
    `${cwd}/src/render.tsx`,
    `
    import { renderToString } from 'react-dom/server'
    import { Demo } from './demo'
    if (!renderToString(<Demo />).trim()) throw new Error('Empty standalone ${component}')
    console.log('Rendered standalone ${component} with default props')
  `,
  )
  await run('bun', '--bun', 'tsc', '--noEmit')
  await run('bun', 'src/render.tsx')
  await run('bun', 'build', 'src/demo.tsx', '--target', 'browser', '--outdir', 'dist')
}

async function testRegistry() {
  const { cwd, run } = await createConsumer('registry', [...entries.keys()])

  const targets = new Set(items.flatMap((item) => item.files.map((file) => file.target)))
  for (const target of targets) {
    const path = target.replace(/^@components\//, 'src/widgets/')
    if (!(await Bun.file(`${cwd}/${path}`).exists())) throw new Error(`Missing installed file ${path}`)
  }

  const imports = items.map((item, i) => {
    const path = item.files[0].target.replace(/^@components\//, '@/widgets/').replace(/\.tsx?$/, '')
    return `export * as Item${i} from "${path}"`
  })
  await Bun.write(`${cwd}/src/index.tsx`, imports.join('\n'))
  for (const item of catalog) {
    const snippet = example(item, { accent: '#ff702f', motion: true }, item.initial)
    await Bun.write(`${cwd}/src/examples/${item.slug}.tsx`, snippet.replace('@/components/', '@/widgets/'))
  }
  await run('bun', '--bun', 'tsc', '--noEmit')
  await run('bun', 'build', 'src/index.tsx', '--target', 'browser', '--outdir', 'dist')
  console.log(`Verified ${items.length} registry items and ${targets.size} installed files.`)
}

try {
  await mkdir(`${root}/tmp`)
  await mkdir(`${root}/home`)
  await testCatalogSnippet('assistant', ['role="log"', 'Show tempo', 'Send message'])
  await testCatalogSnippet('gravity', ['fm-gravity', '<button'])
  await testOrbit()
  await testShowcase()
  await testSpace()
  for (const block of blocks) await testBlock(block)
  await testRegistry()
} finally {
  server.stop(true)
  await rm(root, { recursive: true, force: true })
}
