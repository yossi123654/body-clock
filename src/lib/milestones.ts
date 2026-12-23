import type { BodyCounter } from '../data/body'

export type Tier = 'small' | 'notable' | 'big' | 'legendary'

/**
 * The step used for "small surprises": the smallest power of ten that takes at
 * least `minSeconds` to accumulate at this rate. Keeps surprises from firing
 * constantly on fast counters.
 */
export function surpriseStep(rate: number, minSeconds = 600): number {
  const raw = Math.max(1, rate * minSeconds)
  return 10 ** Math.ceil(Math.log10(raw))
}

export function nextMultiple(value: number, step: number): number {
  return (Math.floor(value / step) + 1) * step
}

/** Number of significant digits of an integer, ignoring trailing zeros. */
export function sigDigits(n: number): number {
  let i = Math.round(Math.abs(n))
  if (i === 0) return 0
  while (i % 10 === 0) i /= 10
  return String(i).length
}

export function tierOf(n: number): Tier {
  const s = sigDigits(n)
  if (s <= 1) return 'legendary'
  if (s === 2) return 'big'
  if (s === 3) return 'notable'
  return 'small'
}

/** Next value above `value` with one significant digit: 1,135,000,000 -> 2,000,000,000 */
export function nextOneDigit(value: number): number {
  if (value < 1) return 1
  const base = 10 ** Math.floor(Math.log10(value))
  return (Math.floor(value / base) + 1) * base
}

/** Next value above `value` with two significant digits: 1,135,000,000 -> 1,200,000,000 */
export function nextTwoDigit(value: number): number {
  if (value < 10) return Math.floor(value) + 1
  const base = 10 ** (Math.floor(Math.log10(value)) - 1)
  return (Math.floor(value / base) + 1) * base
}

/** Largest value at or below `value` with one significant digit. */
export function lastOneDigit(value: number): number {
  if (value < 1) return 0
  const base = 10 ** Math.floor(Math.log10(value))
  return Math.floor(value / base) * base
}

export interface Milestone {
  counter: BodyCounter
  value: number
  secondsAway: number
  date: Date
  tier: Tier
  /** Recorded silently while the page was in night mode. */
  night?: boolean
}

const MAX_YEARS = 120

export function upcomingMilestones(
  counters: BodyCounter[],
  values: Record<string, number>,
  now: number,
  limit = 10,
): Milestone[] {
  const out: Milestone[] = []
  for (const c of counters) {
    const v = values[c.id]
    if (v === undefined || v <= 0) continue
    const seen = new Set<number>()
    for (const target of [nextOneDigit(v), nextTwoDigit(v)]) {
      if (seen.has(target)) continue
      seen.add(target)
      const secondsAway = (target - v) / c.ratePerSecond
      if (secondsAway > MAX_YEARS * 365.25 * 86_400) continue
      out.push({
        counter: c,
        value: target,
        secondsAway,
        date: new Date(now + secondsAway * 1000),
        tier: tierOf(target),
      })
    }
  }
  return out.sort((a, b) => a.secondsAway - b.secondsAway).slice(0, limit)
}

export function passedMilestones(
  counters: BodyCounter[],
  values: Record<string, number>,
  now: number,
  limit = 4,
): Milestone[] {
  const out: Milestone[] = []
  for (const c of counters) {
    const v = values[c.id]
    if (v === undefined || v < 1) continue
    const target = lastOneDigit(v)
    if (target <= 0) continue
    const secondsAgo = (v - target) / c.ratePerSecond
    out.push({
      counter: c,
      value: target,
      secondsAway: -secondsAgo,
      date: new Date(now - secondsAgo * 1000),
      tier: tierOf(target),
    })
  }
  return out.sort((a, b) => b.secondsAway - a.secondsAway).slice(0, limit)
}

/** How far `value` is between the last and the next two-digit round number. */
export function progressToNext(value: number): { next: number; pct: number } {
  if (value <= 0) return { next: 1, pct: 0 }
  const next = nextTwoDigit(value)
  const step = value < 10 ? 1 : 10 ** (Math.floor(Math.log10(value)) - 1)
  const prev = next - step
  return { next, pct: Math.min(1, Math.max(0, (value - prev) / (next - prev))) }
}
