const KEY = 'bodyclock.birth'

export function loadBirth(): Date | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const d = new Date(raw)
    return Number.isNaN(d.getTime()) ? null : d
  } catch {
    return null
  }
}

export function saveBirth(d: Date): void {
  try {
    localStorage.setItem(KEY, d.toISOString())
  } catch {
    // Storage may be unavailable. The app still works for this visit.
  }
}

export function clearBirth(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // ignore
  }
}

const COMPACT_KEY = 'bodyclock.compact'

export function loadCompact(): boolean {
  try {
    const raw = localStorage.getItem(COMPACT_KEY)
    return raw === null ? true : raw === '1'
  } catch {
    return true
  }
}

export function saveCompact(v: boolean): void {
  try {
    localStorage.setItem(COMPACT_KEY, v ? '1' : '0')
  } catch {
    // ignore
  }
}
