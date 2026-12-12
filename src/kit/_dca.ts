export type Strategy = { amount: number; interval: number; initial: number }
export type DailyValue = {
  date: string
  price: number
  invested: number
  coins: number
  value: number
  purchases: number
}
export const dayMs = 86400000
/** Buy at each scheduled UTC close and mark all units to that day's close.
 * The starting amount is added to the first recurring purchase. */
export function simulateDCA(prices: readonly number[], start: string, plan: Strategy): DailyValue[] {
  const { amount, interval, initial } = plan
  if (
    !Number.isInteger(interval) ||
    interval < 1 ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    !Number.isFinite(initial) ||
    initial < 0
  )
    throw new RangeError(
      'Expected a positive contribution, a whole-day interval and a nonnegative starting amount.',
    )
  const first = Date.parse(start + 'T00:00:00Z')
  let invested = 0,
    coins = 0,
    purchases = 0
  return prices.map((price, i) => {
    if (!Number.isFinite(price) || price <= 0) throw new RangeError('Missing or invalid daily close.')
    if (i % interval === 0) {
      const cash = amount + (i === 0 ? initial : 0)
      invested += cash
      coins += cash / price
      purchases++
    }
    return {
      date: new Date(first + dayMs * i).toISOString().slice(0, 10),
      price,
      invested,
      coins,
      value: coins * price,
      purchases,
    }
  })
}
export function dailyCsv(rows: readonly DailyValue[]) {
  return [
    'UTC date,BTC-USD close,Cash in (USD),BTC held,BTC value (USD),Purchases',
    ...rows.map((d) =>
      [
        d.date,
        d.price.toFixed(2),
        d.invested.toFixed(2),
        d.coins.toFixed(8),
        d.value.toFixed(2),
        d.purchases,
      ].join(','),
    ),
  ].join('\r\n')
}
