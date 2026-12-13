import { bundle } from './build'

let assets = await bundle(false)
const server = Bun.serve({
  hostname: '127.0.0.1',
  port: Number(Bun.env.PORT || 5173),
  async fetch(request) {
    const path = new URL(request.url).pathname
    if (path === '/' || path === '/index.html') {
      assets = await bundle(false)
      return new Response(Bun.file('index.html'))
    }
    const asset = assets.get(path)
    if (asset) return new Response(asset, { headers: { 'Content-Type': asset.type } })
    if (/^\/(forma\.svg|llms\.txt|r\/[\w-]+\.json|pace\/[a-z0-9-]+\.webp)$/.test(path)) {
      const file = Bun.file('public' + path)
      if (await file.exists()) return new Response(file)
    }
    return new Response('Not found', { status: 404 })
  },
})
console.log('Forma UI at ' + server.url)
