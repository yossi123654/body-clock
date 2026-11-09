import type { CSSProperties } from 'react'
import type { BodyCounter } from '../data/body'
import { formatCount, formatQuantity } from '../lib/format'
import { Icon } from './icons'

interface Props {
  counter: BodyCounter
  value: number
  today: number
  index: number
  compact: boolean
}

export function display(c: BodyCounter, v: number, compact: boolean): string {
  if (c.kind === 'count') return formatCount(v, compact)
  return formatQuantity(v, c.decimals ?? 2, compact)
}

/** A featured counter: large icon, large number, room to breathe. */
export function Plate({ counter, value, today, index, compact }: Props) {
  const style = { '--c': counter.color } as CSSProperties
  const text = display(counter, value, compact)
  const size =
    text.length <= 7 ? 'short' : text.length <= 14 ? '' : text.length <= 18 ? 'long' : 'longer'
  return (
    <article className="plate" style={style}>
      <div className="plate-head">
        <span className="plate-no">Plate {index}</span>
        <Icon id={counter.id} size={44} className={counter.motion ?? ''} strokeWidth={1.25} />
      </div>
      <h3 className="caps">{counter.label}</h3>
      <p className={`plate-num ${size}`}>
        {text}
        {counter.unit && <span className="unit"> {counter.unit}</span>}
      </p>
      <p className="today">
        Today <strong>{display(counter, today, compact)}</strong>
        {counter.unit && ` ${counter.unit}`}
      </p>
      <p className="blurb">{counter.blurb}</p>
      <p className="compare">{counter.compare(value)}</p>
    </article>
  )
}
