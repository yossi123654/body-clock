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
