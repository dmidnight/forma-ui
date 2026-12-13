import ts from 'typescript'
import pkg from '../package.json' with { type: 'json' }

const schema = 'https://ui.shadcn.com/schema'
const kit = 'src/kit'
const output = 'public/r'
const homepage = Bun.env.FORMA_HOMEPAGE || pkg.homepage
const blocks = new Map([
  ['_away.tsx', 'forma-away'],
  ['_investing.tsx', 'forma-bitcoin'],
  ['_operator.tsx', 'forma-operator'],
  ['_pace.tsx', 'forma-pace'],
  ['_showcase.tsx', 'forma-showcase'],
  ['_space-kit.tsx', 'forma-space'],
])

function imports(path, content) {
  if (path.endsWith('.css')) {
    return Array.from(content.matchAll(/@import\s+['"]([^'"]+)['"]/g), (match) => match[1])
  }
  // Type-only dependencies also need to be installed with the editable sources.
  return ts.preProcessFile(content, true, true).importedFiles.map((file) => file.fileName)
}

function pinned(name) {
  const version = pkg.dependencies[name] ?? pkg.devDependencies[name]
  if (!version) throw new Error(`Missing registry dependency: ${name}`)
  return `${name}@${version}`
}

function buildItem(entry, sources) {
  const agent = entry === 'agent.ts'
  const block = blocks.get(entry)
  const name = agent ? 'forma-agent' : (block ?? entry.slice(0, -4))
  const paths = new Set([entry])
  const packages = new Set()
  const files = []
  for (const path of paths) {
    const content = sources.get(path)
    const type = path.endsWith('.css')
      ? 'registry:file'
      : path.endsWith('.tsx')
        ? 'registry:component'
        : 'registry:lib'
    files.push({ path: `${kit}/${path}`, type, target: `@components/forma/${path}`, content })

    for (const specifier of imports(path, content)) {
      if (!specifier.startsWith('.')) {
        const id = specifier
          .split('/')
          .slice(0, specifier.startsWith('@') ? 2 : 1)
          .join('/')
        if (id !== 'react' && id !== 'react-dom') packages.add(id)
        if (id === '@ui-sdk/react') packages.add('@ui-sdk/core')
        continue
      }
      const resolved = new URL(specifier, `file:///${kit}/${path}`).pathname
      if (!resolved.startsWith(`/${kit}/`)) throw new Error(`Unresolved kit import "${specifier}" in ${path}`)
      const base = resolved.slice(kit.length + 2)
      const local = ['', '.ts', '.tsx', '/index.ts', '/index.tsx']
        .map((extension) => base + extension)
        .find((candidate) => sources.has(candidate))
      if (!local) throw new Error(`Unresolved kit import "${specifier}" in ${path}`)
      paths.add(local)
    }
  }
  return {
    $schema: `${schema}/registry-item.json`,
    name,
    type: agent ? 'registry:lib' : block ? 'registry:block' : 'registry:component',
    title: name
      .split('-')
      .map((part) => part[0].toUpperCase() + part.slice(1))
      .join(' '),
    dependencies: [...packages].sort().map(pinned),
    devDependencies: packages.has('three') ? [pinned('@types/three')] : [],
    files,
  }
}

export async function readSources() {
  const paths = new Bun.Glob('**/*.{ts,tsx,css}').scanSync(kit)
  const sources = new Map(
    await Promise.all(Array.from(paths, async (path) => [path, await Bun.file(`${kit}/${path}`).text()])),
  )
  // shadcn installs source files. Installed copies load the product images
  // from the registry host, while local previews can use unpublished images.
  const pace = sources.get('_pace.tsx')
  if (pace) {
    const url = new URL('pace/', homepage).href
    sources.set('_pace.tsx', pace.replace("const artRoot = './pace/'", 'const artRoot = ' + JSON.stringify(url)))
  }
  return sources
}

export function buildRegistry(sources) {
  const entries = [...sources.keys()]
    .sort()
    .filter(
      (path) =>
        path === 'agent.ts' ||
        blocks.has(path) ||
        (path !== 'stage.tsx' && /^[a-z][a-z0-9-]*\.tsx$/.test(path)),
    )
  const items = entries.map((entry) => buildItem(entry, sources))
  const index = {
    $schema: `${schema}/registry.json`,
    name: 'forma',
    homepage,
    items: items.map(({ $schema, files, ...item }) => ({
      ...item,
      files: files.map(({ content, ...file }) => file),
    })),
  }
  return { items, index }
}

if (import.meta.main) {
  const { items, index } = buildRegistry(await readSources())
  for (const item of [...items, index]) {
    const filename = item === index ? 'registry' : item.name
    await Bun.write(`${output}/${filename}.json`, JSON.stringify(item, null, 2) + '\n')
  }
  console.log(`Built ${items.length} shadcn registry items in ${output}/`)
}
