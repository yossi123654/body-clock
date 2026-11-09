import type { CSSProperties } from 'react'
import type { BodyCounter } from '../data/body'
import { formatInt, formatQty } from '../lib/format'
import { Icon } from './icons'

interface Props {
  counter: BodyCounter
  value: number
  today: number
  index: number
}

export function display(c: BodyCounter, v: number): string {
  if (c.kind === 'count') return formatInt(v)
  return formatQty(v, c.decimals ?? 2)
}

/** A featured counter: large icon, large number, room to breathe. */
export function Plate({ counter, value, today, index }: Props) {
  const style = { '--c': counter.color } as CSSProperties
  const text = display(counter, value)
  const size = text.length <= 14 ? '' : text.length <= 18 ? 'long' : 'longer'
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
        Today <strong>{display(counter, today)}</strong>
        {counter.unit && ` ${counter.unit}`}
      </p>
      <p className="blurb">{counter.blurb}</p>
      <p className="compare">{counter.compare(value)}</p>
    </article>
  )
}
