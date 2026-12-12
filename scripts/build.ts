async function thirdPartyLicenses({ inputs }: Bun.BuildMetafile) {
  // Include transitive dependencies and fonts embedded in the CSS.
  const directories = new Set<string>()
  for (const path of Object.keys(inputs)) {
    const directory = path.match(/^.*node_modules\/(?:@[^/]+\/)?[^/]+/)?.[0]
    if (directory) directories.add(directory)
  }
  const notices = await Promise.all(
    [...directories].sort().map(async (directory) => {
      const { name, version } = await Bun.file(directory + '/package.json').json()
      const license = await Bun.file(directory + '/LICENSE').text()
      return `${name}@${version}\n\n${license.trimEnd()}\n`
    }),
  )
  return new Blob([notices.join('\n---\n\n')], { type: 'text/plain;charset=utf-8' })
}

export async function bundle(production: boolean) {
  const result = await Bun.build({
    entrypoints: ['./src/app.tsx'],
    target: 'browser',
    minify: production,
    metafile: production,
    banner: production ? '/*! Third-party notices: ./third-party-licenses.txt */' : undefined,
    sourcemap: production ? 'none' : 'inline',
    define: { 'process.env.NODE_ENV': JSON.stringify(production ? 'production' : 'development') },
    naming: { entry: '[name].[ext]', asset: '[name]-[hash].[ext]' },
  })
  if (!result.success) throw new AggregateError(result.logs, 'Could not bundle Forma UI')
  const assets = new Map<string, Blob>(result.outputs.map((asset) => [asset.path.replace(/^\.\//, '/'), asset]))
  if (result.metafile) assets.set('/third-party-licenses.txt', await thirdPartyLicenses(result.metafile))
  return assets
}

if (import.meta.main) {
  const assets = await bundle(true)
  for (const [path, file] of assets) await Bun.write('dist' + path, file)
  await Bun.write('dist/index.html', Bun.file('index.html'))
  for await (const path of new Bun.Glob('**/*').scan('public'))
    await Bun.write('dist/' + path, Bun.file('public/' + path))
  console.log('Built Forma UI in dist/')
}
