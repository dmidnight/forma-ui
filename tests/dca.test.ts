import { expect, test } from 'bun:test'
import { btcCloses, btcStart } from '../src/kit/_btc-usd'
import { dailyCsv, simulateDCA } from '../src/kit/_dca'

const plan = { amount: 100, interval: 2, initial: 50 }

test('the initial deposit joins the first purchase and holdings reprice on every UTC day', () => {
  const rows = simulateDCA([200, 100, 400, 50], '2024-02-28', plan)
  expect(rows).toEqual([
    { date: '2024-02-28', price: 200, invested: 150, coins: 0.75, value: 150, purchases: 1 },
    { date: '2024-02-29', price: 100, invested: 150, coins: 0.75, value: 75, purchases: 1 },
    { date: '2024-03-01', price: 400, invested: 250, coins: 1, value: 400, purchases: 2 },
    { date: '2024-03-02', price: 50, invested: 250, coins: 1, value: 50, purchases: 2 },
  ])
})

test('daily purchases accumulate fractional BTC without rounding individual fills', () => {
  const rows = simulateDCA([3, 3, 3], '2023-12-31', { amount: 1, interval: 1, initial: 0 })
  expect(rows[0].coins).toBeCloseTo(1 / 3, 12)
  expect(rows[1].date).toBe('2024-01-01')
  expect(rows[2]).toEqual({ date: '2024-01-02', price: 3, invested: 3, coins: 1, value: 3, purchases: 3 })
})

test('CSV includes idle days, CRLF separators, USD cents and eight BTC decimals', () => {
  const rows = simulateDCA([3, 10], '2025-01-01', { amount: 1, interval: 7, initial: 0 })
  const header = 'UTC date,BTC-USD close,Cash in (USD),BTC held,BTC value (USD),Purchases'
  expect(dailyCsv(rows)).toBe(
    [header, '2025-01-01,3.00,1.00,0.33333333,1.00,1', '2025-01-02,10.00,1.00,0.33333333,3.33,1'].join(
      '\r\n',
    ),
  )
  expect(dailyCsv(simulateDCA([], '2025-01-01', plan))).toBe(header)
})

test('invalid recurring amounts, starting amounts and day intervals are rejected', () => {
  for (const [field, invalid] of Object.entries({
    amount: [0, -1, NaN, Infinity],
    initial: [-1, NaN, Infinity],
    interval: [0, -1, 1.5, NaN, Infinity],
  })) {
    for (const value of invalid) {
      expect(() => simulateDCA([100], btcStart, { ...plan, [field]: value })).toThrow(RangeError)
    }
  }
})

test('a malformed start or invalid close, even between purchases, rejects the simulation', () => {
  expect(() => simulateDCA([100], 'not-a-date', plan)).toThrow(RangeError)
  for (const close of [0, -1, NaN, Infinity]) {
    expect(() => simulateDCA([100, close, 200], btcStart, plan)).toThrow(RangeError)
  }
})

test('the bundled BTC-USD series spans every UTC day of 2023–2025 and supports 157 weekly buys', () => {
  expect(btcStart).toBe('2023-01-01')
  expect(btcCloses).toHaveLength(1096)
  const rows = simulateDCA(btcCloses, btcStart, { amount: 100, interval: 7, initial: 0 })
  expect(rows[0].price).toBe(16611.58)
  expect(rows[424]).toMatchObject({ date: '2024-02-29', price: 61179.03 })
  const last = rows.at(-1)!
  expect(last).toMatchObject({ date: '2025-12-31', price: 87497.94, invested: 15700, purchases: 157 })
  expect(last.coins).toBeCloseTo(0.32581137948343475, 12)
  expect(last.value).toBeCloseTo(28507.82, 2)
})
