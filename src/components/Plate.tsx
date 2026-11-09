import type { CSSProperties, ReactNode } from 'react'
import type { BodyCounter } from '../data/body'
import { formatCount, formatQuantity } from '../lib/format'
import { Icon } from './icons'

interface Props {
  counter: BodyCounter
  value: number
  today: number
  index: number
  compact: boolean
  className?: string
  /** Controls rendered in the plate head, beside the icon. */
  controls?: ReactNode
  /** A short caption under the number. */
  note?: ReactNode
}

export function display(c: BodyCounter, v: number, compact: boolean): string {
  if (c.kind === 'count') return formatCount(v, compact)
  return formatQuantity(v, c.decimals ?? 2, compact)
}

/** A featured counter: large icon, large number, room to breathe. */
export function Plate({ counter, value, today, index, compact, className = '', controls, note }: Props) {
  const style = { '--c': counter.color } as CSSProperties
  const text = display(counter, value, compact)
  const size =
    text.length <= 7 ? 'short' : text.length <= 14 ? '' : text.length <= 18 ? 'long' : 'longer'
  return (
    <article className={`plate ${className}`} style={style}>
      <div className="plate-head">
        <span className="plate-no">Plate {index}</span>
        <span className="plate-tools">
          {controls}
          <Icon id={counter.id} size={44} strokeWidth={1.25} />
        </span>
      </div>
      <div className="plate-body">
        <h3 className="caps">{counter.label}</h3>
        <p className={`plate-num ${size}`}>
          {text}
          {counter.unit && <span className="unit"> {counter.unit}</span>}
        </p>
        <p className="today">
          Today <strong>{display(counter, today, compact)}</strong>
          {counter.unit && ` ${counter.unit}`}
        </p>
      </div>
      {note && <p className="plate-note">{note}</p>}
      <p className="blurb">{counter.blurb}</p>
      <p className="compare">{counter.compare(value)}</p>
    </article>
  )
}
