import { useCallback, useEffect, useMemo, useState } from 'react'
import { dayInfo, type DayInfo, type Location, type Phase } from '../lib/sun'
import { loadLocation, loadMode, saveLocation, saveMode, type Mode } from '../lib/storage'

export interface DayPhase {
  /** The phase in effect, after any manual override. */
  phase: Phase
  /** What the clock says, ignoring the override. */
  auto: DayInfo
  mode: Mode
  location: Location | null
  toggle: () => void
  requestLocation: () => Promise<boolean>
}

export function useDayPhase(now: number): DayPhase {
  const [mode, setModeState] = useState<Mode>(() => loadMode())
  const [location, setLocation] = useState<Location | null>(() => loadLocation())

  const minute = Math.floor(now / 60_000)
  const auto = useMemo(
    () => dayInfo(now, location),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [minute, location],
  )

  const phase: Phase = mode === 'auto' ? auto.phase : mode

  const setMode = useCallback((m: Mode) => {
    saveMode(m)
    setModeState(m)
  }, [])

  // Flip to the other phase. If that is what the clock says anyway, go back to auto.
  const toggle = useCallback(() => {
    const target: Phase = phase === 'day' ? 'night' : 'day'
    setMode(target === auto.phase ? 'auto' : target)
  }, [phase, auto.phase, setMode])

  const requestLocation = useCallback(() => {
    return new Promise<boolean>((resolve) => {
      if (!('geolocation' in navigator)) {
        resolve(false)
        return
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = { lat: pos.coords.latitude, lon: pos.coords.longitude }
          saveLocation(loc)
          setLocation(loc)
          resolve(true)
        },
        () => resolve(false),
        { timeout: 10_000, maximumAge: 3_600_000 },
      )
    })
  }, [])

  useEffect(() => {
    document.documentElement.dataset.phase = phase
    return () => {
      delete document.documentElement.dataset.phase
    }
  }, [phase])

  return { phase, auto, mode, location, toggle, requestLocation }
}
