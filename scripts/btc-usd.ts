// Run `bun scripts/btc-usd.ts --check` to verify the snapshot or omit --check to regenerate it.
const endpoint = 'https://api.exchange.coinbase.com/products/BTC-USD/candles'
const docs = 'https://docs.cdp.coinbase.com/api-reference/exchange-api/rest-api/products/get-product-candles'
const target = new URL('../src/kit/_btc-usd.ts', import.meta.url)
const day = 86400
const iso = (seconds: number) => new Date(seconds * 1000).toISOString().slice(0, 10)
const prices = new Map<number, number>()

// Coinbase caps a response at 300 candles. Each nine-month request covers at most 276.
for (let month = 0; month < 36; month += 9) {
  const start = Date.UTC(2023, month, 1) / 1000
  const end = Date.UTC(2023, month + 9, 1) / 1000
  const url = `${endpoint}?start=${iso(start)}T00:00:00Z&end=${iso(end - 1)}T23:59:59Z&granularity=${day}`
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) })
  if (!response.ok) throw new Error(`Coinbase returned HTTP ${response.status} for ${url}`)
  const candles: unknown = await response.json()
  if (!Array.isArray(candles)) throw new Error(`Invalid response for ${url}`)
  for (const row of candles) {
    if (!Array.isArray(row) || row.length !== 6 || !row.every(Number.isFinite)) {
      throw new Error(`Unexpected candle format for ${url}`)
    }
    const [time, low, high, open, close, volume] = row
    // Coinbase can return extra candles preceding the requested interval.
    if (time < start || time >= end) continue
    if (time % day || prices.has(time)) throw new Error(`Unexpected or duplicate timestamp ${time}`)
    if (low <= 0 || Math.min(open, close) < low || Math.max(open, close) > high || volume <= 0) {
      throw new Error(`Invalid OHLCV for ${iso(time)}`)
    }
    prices.set(time, close)
  }
  console.log(`Fetched ${url}`)
}

// Generate in calendar order, never interpolating absent dates.
const rows: string[] = []
for (let month = 0; month < 36; month++) {
  const start = Date.UTC(2023, month, 1) / 1000
  const end = Date.UTC(2023, month + 1, 1) / 1000
  const values: number[] = []
  for (let time = start; time < end; time += day) {
    const close = prices.get(time)
    if (close === undefined) throw new Error(`Missing close for ${iso(time)}`)
    values.push(close)
  }
  rows.push(`  // ${iso(start).slice(0, 7)}`)
  for (let i = 0; i < values.length; i += 8) rows.push(`  ${values.slice(i, i + 8).join(', ')},`)
}
if (prices.size !== 1096) throw new Error(`Expected 1,096 daily closes, got ${prices.size}`)
const source = `// BTC-USD daily closes in USD, one per UTC day through 2025-12-31 inclusive.
// Generated with bun scripts/btc-usd.ts from ${endpoint}
export const btcSource = 'Coinbase Exchange'
export const btcSourceUrl = '${docs}'
export const btcStart = '2023-01-01'
export const btcCloses: number[] = [
${rows.join('\n')}
]
`
if (Bun.argv.includes('--check')) {
  if ((await Bun.file(target).text()) !== source) throw new Error('Snapshot differs from Coinbase Exchange')
} else {
  await Bun.write(target, source)
}
console.log(`Validated ${prices.size} consecutive BTC-USD closing prices`)
