import type { CSSProperties } from 'react'
import type { BodyCounter } from '../data/body'
import { display } from './Plate'
import { Icon } from './icons'

interface Props {
  counter: BodyCounter
  value: number
  today: number
  compact: boolean
}

/** A compact counter: label and note on the left, number on the right, hairline below. */
export function LedgerRow({ counter, value, today, compact }: Props) {
  const style = { '--c': counter.color } as CSSProperties
  const text = display(counter, value, compact)
  const size =
    text.length <= 7 ? 'short' : text.length <= 12 ? '' : text.length <= 17 ? 'long' : 'longer'
  return (
    <li className="row" style={style}>
      <Icon id={counter.id} size={26} className={counter.motion ?? ''} />
      <div className="row-text">
        <h3 className="caps">{counter.label}</h3>
        <p className="blurb">{counter.blurb}</p>
      </div>
      <div className="row-figure">
        <p className={`row-num ${size}`}>
          {text}
          {counter.unit && <span className="unit"> {counter.unit}</span>}
        </p>
        <p className="today">
          Today <strong>{display(counter, today, compact)}</strong>
          {counter.unit && ` ${counter.unit}`}
        </p>
      </div>
      <p className="compare row-compare">{counter.compare(value)}</p>
    </li>
  )
}
