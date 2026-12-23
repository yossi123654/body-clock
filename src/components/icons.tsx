import type { ReactNode } from 'react'

/** Monoline icons, one per counter. 24x24, stroke based, inherit color. */
const PATHS: Record<string, ReactNode> = {
  heartbeats: (
    <path d="M12 20.3S4.6 15.7 2.9 11.2C1.6 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.4 3.4 4.1 6.7C19.4 15.7 12 20.3 12 20.3z" />
  ),
  breaths: (
    <>
      <path d="M12 3v9" />
      <path d="M11 11c-1.2 0-2.1.6-3 2-1.5 2.3-3 3.3-4.6 3.6-.5.1-.9.5-.9 1V20c0 .6.4 1 1 1 3.7 0 6.6-2.1 7.5-5.6V11z" />
      <path d="M13 11c1.2 0 2.1.6 3 2 1.5 2.3 3 3.3 4.6 3.6.5.1.9.5.9 1V20c0 .6-.4 1-1 1-3.7 0-6.6-2.1-7.5-5.6V11z" />
    </>
  ),
  blinks: (
    <>
      <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  redcells: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M7.5 12c0-1.4 2-2.4 4.5-2.4s4.5 1 4.5 2.4-2 2.4-4.5 2.4-4.5-1-4.5-2.4z" />
    </>
  ),
  skin: (
    <>
      <path d="M11 3l1.7 4.8L17.5 9.5l-4.8 1.7L11 16l-1.7-4.8L4.5 9.5l4.8-1.7z" />
      <path d="M18.5 15l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
    </>
  ),
  laps: (
    <>
      <path d="M4 12a8 8 0 0 1 14-5.3" />
      <path d="M18 3v4h-4" />
      <path d="M20 12a8 8 0 0 1-14 5.3" />
      <path d="M6 21v-4h4" />
    </>
  ),
  pumped: (
    <>
      <path d="M12 20.3S4.6 15.7 2.9 11.2C1.6 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.4 3.4 4.1 6.7C19.4 15.7 12 20.3 12 20.3z" />
      <path d="M6 12h3l1.5-2.5 2 5 1.5-2.5h4" />
    </>
  ),
  photons: (
    <>
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" />
    </>
  ),
  saccades: (
    <>
      <circle cx="7" cy="12" r="4" />
      <circle cx="17" cy="12" r="4" />
      <circle cx="8.3" cy="11.5" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="18.3" cy="11.5" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
  thoughts: (
    <>
      <path d="M7.5 16.5a4 4 0 0 1-.6-7.9 5 5 0 0 1 9.6-1.1 4 4 0 0 1 .9 7.9l-.4.1H7.5z" />
      <circle cx="6" cy="19.5" r="1" />
      <circle cx="3.6" cy="21.6" r="0.6" fill="currentColor" stroke="none" />
    </>
  ),
  swallows: (
    <>
      <path d="M6.5 3.5h11l-1.4 16a1 1 0 0 1-1 .9H8.9a1 1 0 0 1-1-.9z" />
      <path d="M8 11c1.3-.9 2.7-.9 4 0s2.7.9 4 0" />
    </>
  ),
  toots: (
    <>
      <path d="M3 8h9a2.5 2.5 0 1 0-2.5-2.5" />
      <path d="M3 12h14a3 3 0 1 1-3 3" />
      <path d="M3 16h6a2 2 0 1 1-2 2" />
    </>
  ),
  hair: (
    <>
      <path d="M7 3c3 3-3 6 0 9s-3 6 0 9" />
      <path d="M12 3c3 3-3 6 0 9s-3 6 0 9" />
      <path d="M17 3c3 3-3 6 0 9s-3 6 0 9" />
    </>
  ),
  exhaled: (
    <>
      <path d="M12 4v16M6 20h12M12 6L5 8.5M12 6l7 2.5" />
      <path d="M2 14a3 3 0 0 0 6 0L5 8.5zM16 14a3 3 0 0 0 6 0l-3-5.5z" />
    </>
  ),
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />,
  saliva: (
    <>
      <path d="M12 3s6 6.4 6 10.8a6 6 0 0 1-12 0C6 9.4 12 3 12 3z" />
      <path d="M9.3 14a2.7 2.7 0 0 0 2.2 2.6" />
    </>
  ),
}

interface Props {
  id: string
  size?: number
  className?: string
  strokeWidth?: number
}

export function Icon({ id, size = 24, className = '', strokeWidth = 1.5 }: Props) {
  return (
    <svg
      className={`ico ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[id]}
    </svg>
  )
}
