import type { CSSProperties, ReactNode } from 'react'
import type { BodyCounter } from '../data/body'
import { formatCount, formatQuantity } from '../lib/format'
import { Icon } from './icons'

interface Props {
  counter: BodyCounter
  value: number
  today: number
  compact: boolean
  className?: string
  /** Controls rendered in the tile head. */
  controls?: ReactNode
  /** A short caption under the number. */
  note?: ReactNode
  /** Replaces the faint watermark icon. */
  visual?: ReactNode
}

export function display(c: BodyCounter, v: number, compact: boolean): string {
  if (c.kind === 'count') return formatCount(v, compact)
  return formatQuantity(v, c.decimals ?? 2, compact)
}

/** A featured counter: a tinted tile with a large number and a quiet visual. */
export function Plate({ counter, value, today, compact, className = '', controls, note, visual }: Props) {
  const style = { '--c': counter.color } as CSSProperties
  const text = display(counter, value, compact)
  const size =
    text.length <= 7 ? 'short' : text.length <= 14 ? '' : text.length <= 18 ? 'long' : 'longer'
  return (
    <article className={`tile plate ${className}`} style={style}>
      {visual ?? <Icon id={counter.id} size={190} strokeWidth={0.5} className="watermark" />}
      <div className="tile-head">
        <span className="chip-ico">
          <Icon id={counter.id} size={20} />
        </span>
        <h3 className="caps">{counter.label}</h3>
        {controls && <span className="tile-controls">{controls}</span>}
      </div>
      <p className={`plate-num ${size}`}>
        {text}
        {counter.unit && <span className="unit"> {counter.unit}</span>}
      </p>
      <p className="today">
        Today <strong>{display(counter, today, compact)}</strong>
        {counter.unit && ` ${counter.unit}`}
      </p>
      {note && <p className="plate-note">{note}</p>}
      <p className="blurb">{counter.blurb}</p>
      <p className="compare">{counter.compare(value)}</p>
    </article>
  )
}
