export function formatInt(n: number): string {
  return Math.floor(n).toLocaleString('en-US')
}

export function formatQty(n: number, decimals: number): string {
  return n.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

const WORDS: [number, string][] = [
  [1e15, 'quadrillion'],
  [1e12, 'trillion'],
  [1e9, 'billion'],
  [1e6, 'million'],
  [1e3, 'thousand'],
]

/** 1,135,000,000 -> "1.14 billion" */
export function formatWords(n: number): string {
  for (const [v, w] of WORDS) {
    if (n >= v) {
      const x = n / v
      const digits = x >= 100 ? 0 : x >= 10 ? 1 : 2
      return `${x.toLocaleString('en-US', { maximumFractionDigits: digits })} ${w}`
    }
  }
  return formatInt(n)
}

export function ordinal(n: number): string {
  const i = Math.floor(n)
  const mod100 = i % 100
  const mod10 = i % 10
  if (mod100 >= 11 && mod100 <= 13) return 'th'
  if (mod10 === 1) return 'st'
  if (mod10 === 2) return 'nd'
  if (mod10 === 3) return 'rd'
  return 'th'
}

export function pad2(n: number): string {
  return String(Math.floor(n)).padStart(2, '0')
}

/** Compact countdown: "04:12" or "1:04:12" or "3 days 04:12:09" */
export function countdown(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds))
  const days = Math.floor(s / 86_400)
  const h = Math.floor((s % 86_400) / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  if (days > 0) return `${days} day${days === 1 ? '' : 's'} ${pad2(h)}:${pad2(m)}:${pad2(sec)}`
  if (h > 0) return `${h}:${pad2(m)}:${pad2(sec)}`
  return `${pad2(m)}:${pad2(sec)}`
}

/** Human duration: "3 years", "14 days", "2 hours", "5 minutes" */
export function humanDuration(seconds: number): string {
  const s = Math.max(0, seconds)
  const units: [number, string][] = [
    [365.25 * 86_400, 'year'],
    [30.44 * 86_400, 'month'],
    [86_400, 'day'],
    [3600, 'hour'],
    [60, 'minute'],
    [1, 'second'],
  ]
  for (const [size, name] of units) {
    if (s >= size) {
      const n = s / size
      const shown = n >= 10 ? Math.round(n) : Math.round(n * 10) / 10
      return `${shown.toLocaleString('en-US')} ${name}${shown === 1 ? '' : 's'}`
    }
  }
  return 'now'
}

export function formatDate(d: Date): string {
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}

export function formatDateTime(d: Date): string {
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

const SUFFIX: [number, string][] = [
  [1e15, 'Q'],
  [1e12, 'T'],
  [1e9, 'B'],
  [1e6, 'M'],
  [1e3, 'K'],
]

/** Three significant digits: 956, 19.1, 1.38 */
function sig(x: number): string {
  const abs = Math.abs(x)
  const decimals = abs >= 100 ? 0 : abs >= 10 ? 1 : 2
  return x.toLocaleString('en-US', { maximumFractionDigits: decimals })
}

/** 956,123,456 -> "956M". Below `threshold` the number is grouped in full. */
export function formatCompact(n: number, threshold = 100_000): string {
  const abs = Math.abs(n)
  if (abs < threshold) return formatInt(n)
  for (let i = 0; i < SUFFIX.length; i++) {
    const [v, s] = SUFFIX[i]
    if (abs < v) continue
    const x = n / v
    // 999.6M would round to "1,000M"; promote it to 1B instead.
    if (Math.abs(x) >= 999.5 && i > 0) return `${sig(x / 1000)}${SUFFIX[i - 1][1]}`
    return `${sig(x)}${s}`
  }
  return formatInt(n)
}

export function formatCount(n: number, compact: boolean): string {
  return compact ? formatCompact(n) : formatInt(n)
}

export function formatQuantity(n: number, decimals: number, compact: boolean): string {
  if (!compact) return formatQty(n, decimals)
  const abs = Math.abs(n)
  if (abs >= 1000) return formatCompact(n, 1000)
  if (abs >= 1) return sig(n)
  return formatQty(n, decimals)
}
