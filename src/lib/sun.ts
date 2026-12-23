/* Sunrise and sunset from latitude and longitude. The classic compact
 * algorithm (as in SunCalc), accurate to a minute or two, which is all a
 * page that dims at dusk needs. */

const rad = Math.PI / 180
const dayMs = 86_400_000
const J1970 = 2440588
const J2000 = 2451545
const obliquity = rad * 23.4397
const J0 = 0.0009

const toJulian = (date: Date) => date.valueOf() / dayMs - 0.5 + J1970
const fromJulian = (j: number) => new Date((j + 0.5 - J1970) * dayMs)
const toDays = (date: Date) => toJulian(date) - J2000
const solarMeanAnomaly = (d: number) => rad * (357.5291 + 0.98560028 * d)
const eclipticLongitude = (M: number) =>
  M +
  rad * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M)) +
  rad * 102.9372 +
  Math.PI
const declination = (l: number) => Math.asin(Math.sin(obliquity) * Math.sin(l))
const julianCycle = (d: number, lw: number) => Math.round(d - J0 - lw / (2 * Math.PI))
const approxTransit = (Ht: number, lw: number, n: number) => J0 + (Ht + lw) / (2 * Math.PI) + n
const solarTransitJ = (ds: number, M: number, L: number) =>
  J2000 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L)
const hourAngle = (h: number, phi: number, d: number) =>
  Math.acos((Math.sin(h) - Math.sin(phi) * Math.sin(d)) / (Math.cos(phi) * Math.cos(d)))

export interface Location {
  lat: number
  lon: number
}

export interface SunTimes {
  sunrise: Date
  sunset: Date
}

/** Sun times for the calendar day containing `date`, or null near the poles. */
export function sunTimes(date: Date, lat: number, lon: number): SunTimes | null {
  const lw = rad * -lon
  const phi = rad * lat
  const d = toDays(date)
  const n = julianCycle(d, lw)
  const ds = approxTransit(0, lw, n)
  const M = solarMeanAnomaly(ds)
  const L = eclipticLongitude(M)
  const dec = declination(L)
  const Jnoon = solarTransitJ(ds, M, L)
  const w = hourAngle(-0.833 * rad, phi, dec)
  if (Number.isNaN(w)) return null
  const Jset = solarTransitJ(approxTransit(w, lw, n), M, L)
  const Jrise = Jnoon - (Jset - Jnoon)
  return { sunrise: fromJulian(Jrise), sunset: fromJulian(Jset) }
}

const FALLBACK_SUNRISE = [6, 30]
const FALLBACK_SUNSET = [18, 30]

/** Sun times for a local calendar day, with a fixed fallback when no location is known. */
export function timesFor(dayStart: Date, loc: Location | null): SunTimes {
  if (loc) {
    const noon = new Date(dayStart)
    noon.setHours(12, 0, 0, 0)
    const t = sunTimes(noon, loc.lat, loc.lon)
    if (t) return t
  }
  const sunrise = new Date(dayStart)
  sunrise.setHours(FALLBACK_SUNRISE[0], FALLBACK_SUNRISE[1], 0, 0)
  const sunset = new Date(dayStart)
  sunset.setHours(FALLBACK_SUNSET[0], FALLBACK_SUNSET[1], 0, 0)
  return { sunrise, sunset }
}

export type Phase = 'day' | 'night'

export interface DayInfo {
  phase: Phase
  sunrise: Date
  sunset: Date
}

export function dayInfo(now: number, loc: Location | null): DayInfo {
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)
  const t = timesFor(today, loc)
  const phase: Phase = now >= t.sunrise.getTime() && now < t.sunset.getTime() ? 'day' : 'night'
  return { phase, sunrise: t.sunrise, sunset: t.sunset }
}

export function dayKey(now: number): string {
  const d = new Date(now)
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}
