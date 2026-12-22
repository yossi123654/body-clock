import type { ReactNode } from 'react'
import { Dial } from './Dial'

interface Props {
  seconds?: number
  /** Stop the brand mark's hand. The dashboard lets only the breath move. */
  still?: boolean
  right?: ReactNode
}

export function Masthead({ seconds = 0, still = false, right }: Props) {
  return (
    <header className="topbar">
      <div className="brand">
        <Dial size={30} seconds={seconds} className={`brand-mark ${still ? 'still' : ''}`} />
        <span className="wordmark">Bodyclock</span>
      </div>
      <div className="topbar-right">{right}</div>
    </header>
  )
}
