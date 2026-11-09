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

export type Mode = 'auto' | 'day' | 'night'

const MODE_KEY = 'bodyclock.mode'

export function loadMode(): Mode {
  try {
    const raw = localStorage.getItem(MODE_KEY)
    return raw === 'day' || raw === 'night' ? raw : 'auto'
  } catch {
    return 'auto'
  }
}

export function saveMode(m: Mode): void {
  try {
    localStorage.setItem(MODE_KEY, m)
  } catch {
    // ignore
  }
}

const LOC_KEY = 'bodyclock.location'

export function loadLocation(): { lat: number; lon: number } | null {
  try {
    const raw = localStorage.getItem(LOC_KEY)
    if (!raw) return null
    const v = JSON.parse(raw) as { lat?: unknown; lon?: unknown }
    if (typeof v.lat === 'number' && typeof v.lon === 'number') return { lat: v.lat, lon: v.lon }
    return null
  } catch {
    return null
  }
}

export function saveLocation(loc: { lat: number; lon: number }): void {
  try {
    localStorage.setItem(LOC_KEY, JSON.stringify(loc))
  } catch {
    // ignore
  }
}

const SUNSET_KEY = 'bodyclock.sunsetDone'

export function loadSunsetDone(): string | null {
  try {
    return localStorage.getItem(SUNSET_KEY)
  } catch {
    return null
  }
}

export function saveSunsetDone(day: string): void {
  try {
    localStorage.setItem(SUNSET_KEY, day)
  } catch {
    // ignore
  }
}

export interface NightEntry {
  id: string
  value: number
  at: number
}

const NIGHT_KEY = 'bodyclock.nightlog'

export function loadNightLog(): NightEntry[] {
  try {
    const raw = localStorage.getItem(NIGHT_KEY)
    if (!raw) return []
    const v = JSON.parse(raw)
    return Array.isArray(v) ? (v as NightEntry[]) : []
  } catch {
    return []
  }
}

export function saveNightLog(entries: NightEntry[]): void {
  try {
    localStorage.setItem(NIGHT_KEY, JSON.stringify(entries.slice(-40)))
  } catch {
    // ignore
  }
}
