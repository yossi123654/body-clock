import type { CSSProperties } from 'react'
import type { BodyCounter } from '../data/body'
import { progressToNext } from '../lib/milestones'
import { display } from './Plate'
import { Icon } from './icons'

interface Props {
  counter: BodyCounter
  value: number
  today: number
  compact: boolean
}

/** A small counter tile with a bar showing the way to its next round number. */
export function LedgerRow({ counter, value, today, compact }: Props) {
  const style = { '--c': counter.color } as CSSProperties
  const text = display(counter, value, compact)
  const size = text.length <= 8 ? '' : text.length <= 14 ? 'long' : 'longer'
  const { next, pct } = progressToNext(value)
  return (
    <li className="tile small" style={style}>
      <div className="tile-head">
        <span className="chip-ico">
          <Icon id={counter.id} size={18} />
        </span>
        <h3 className="caps">{counter.label}</h3>
      </div>
      <p className={`tile-num ${size}`}>
        {text}
        {counter.unit && <span className="unit"> {counter.unit}</span>}
      </p>
      <p className="today">
        Today <strong>{display(counter, today, compact)}</strong>
        {counter.unit && ` ${counter.unit}`}
      </p>
      <div className="progress" aria-hidden="true">
        <span className="progress-bar">
          <span style={{ width: `${pct * 100}%` }} />
        </span>
        <span className="progress-label">
          {Math.floor(pct * 100)}% to {display(counter, next, true)}
          {counter.unit && ` ${counter.unit}`}
        </span>
      </div>
      <p className="blurb">{counter.blurb}</p>
      <p className="compare">{counter.compare(value)}</p>
    </li>
  )
}
