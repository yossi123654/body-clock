import type { CSSProperties } from 'react'

interface Props {
  size?: number
  /** Seconds into the current minute, so the hand matches the clock. */
  seconds?: number
  className?: string
}

const TICKS = Array.from({ length: 60 }, (_, i) => i)

/** A clock face with a 60 second hand. The brand mark: one lap a minute, like your blood. */
export function Dial({ size = 240, seconds = 0, className = '' }: Props) {
  const handStyle = { animationDelay: `${-seconds}s` } as CSSProperties
  return (
    <svg
      className={`dial ${className}`}
      viewBox="0 0 200 200"
      width={size}
      height={size}
      aria-hidden="true"
    >
      <circle cx="100" cy="100" r="97" className="dial-ring" />
      <circle cx="100" cy="100" r="72" className="dial-ring faint" />
      {TICKS.map((i) => {
        const major = i % 5 === 0
        const a = (i / 60) * Math.PI * 2
        const r1 = major ? 84 : 89
        const r2 = 94
        return (
          <line
            key={i}
            x1={100 + r1 * Math.sin(a)}
            y1={100 - r1 * Math.cos(a)}
            x2={100 + r2 * Math.sin(a)}
            y2={100 - r2 * Math.cos(a)}
            className={major ? 'tick major' : 'tick'}
          />
        )
      })}
      <g className="hand" style={handStyle}>
        <line x1="100" y1="112" x2="100" y2="22" />
        <circle cx="100" cy="100" r="2.5" />
      </g>
      <circle cx="100" cy="100" r="6" className="pulse-dot" />
    </svg>
  )
}
