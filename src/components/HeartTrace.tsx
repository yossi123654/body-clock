import { useEffect, useRef } from 'react'

// One beat of the trace is 200 units wide on a baseline of y = 80. Six fit the view.
const BEAT = 'h70 l10 -8 l10 8 h15 l8 12 l12 -70 l12 86 l8 -28 h20 q10 -14 20 0 h15'
const BEATS = 6
const WIDTH = BEATS * 200
const HEIGHT = 120
const PATH = `M0 80 ${Array(BEATS).fill(BEAT).join(' ')}`

/** Seconds for the dot to cross the whole trace, like a slow monitor sweep. */
const SWEEP_SECONDS = 12

// The same beat as straight segments, so the dot can find its height at any x.
const POINTS: [number, number][] = [
  [0, 80],
  [70, 80],
  [80, 72],
  [90, 80],
  [105, 80],
  [113, 92],
  [125, 22],
  [137, 108],
  [145, 80],
  [165, 80],
]

function heightAt(x: number): number {
  const b = x % 200
  if (b >= 185) return 80
  if (b >= 165) {
    // The rounded bump after the spike.
    const t = (b - 165) / 20
    return 80 - 28 * t * (1 - t)
  }
  for (let i = 1; i < POINTS.length; i++) {
    const [x1, y1] = POINTS[i]
    if (b <= x1) {
      const [x0, y0] = POINTS[i - 1]
      return y0 + ((y1 - y0) * (b - x0)) / (x1 - x0)
    }
  }
  return 80
}

/**
 * A hospital-style heartbeat trace: a glowing dot sweeps left to right along the
 * line, the stretch behind it is bright and fades, and a small gap runs ahead.
 */
export function HeartTrace() {
  const box = useRef<HTMLDivElement>(null)
  const dot = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const start = performance.now()
    const frame = (t: number) => {
      const p = (((t - start) / 1000) % SWEEP_SECONDS) / SWEEP_SECONDS
      const y = heightAt(p * WIDTH) / HEIGHT
      // Fade the dot in and out at the edges, where the line itself fades.
      const edge = Math.min(1, Math.min(p, 1 - p) / 0.1)
      box.current?.style.setProperty('--x', `${(p * 100).toFixed(3)}%`)
      if (dot.current) {
        dot.current.style.left = `${p * 100}%`
        dot.current.style.top = `${y * 100}%`
        dot.current.style.opacity = String(edge)
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="ecg" ref={box} aria-hidden="true">
      <div className="ecg-lines">
        <svg className="ecg-base" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none">
          <path d={PATH} />
        </svg>
        <svg className="ecg-trail" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none">
          <path d={PATH} />
        </svg>
      </div>
      <span className="ecg-dot" ref={dot} />
    </div>
  )
}
