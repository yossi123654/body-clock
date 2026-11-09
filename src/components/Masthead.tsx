import type { ReactNode } from 'react'
import { Dial } from './Dial'

interface Props {
  seconds?: number
  right?: ReactNode
}

export function Masthead({ seconds = 0, right }: Props) {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
  return (
    <header className="masthead">
      <div className="brand">
        <Dial size={30} seconds={seconds} className="brand-mark" />
        <span className="wordmark">Bodyclock</span>
      </div>
      <p className="masthead-date caps">{today}</p>
      <div className="masthead-right">{right}</div>
    </header>
  )
}
