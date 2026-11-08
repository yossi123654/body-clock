import type { CSSProperties } from 'react'
import type { BodyCounter } from '../data/body'
import { formatInt, formatQty } from '../lib/format'

interface Props {
  counter: BodyCounter
  value: number
  today: number
}

function display(c: BodyCounter, v: number): string {
  if (c.kind === 'count') return formatInt(v)
  return formatQty(v, c.decimals ?? 2)
}

export function CounterCard({ counter, value, today }: Props) {
  const text = display(counter, value)
  const size = text.length <= 11 ? 'xl' : text.length <= 15 ? 'lg' : text.length <= 20 ? 'md' : 'sm'
  const style = { '--hue': counter.hue } as CSSProperties

  return (
    <article className="card" style={style}>
      <header>
        <span className={`icon ${counter.motion ?? ''}`} aria-hidden="true">
          {counter.emoji}
        </span>
        <h3>{counter.label}</h3>
      </header>
      <p className={`num ${size}`}>
        {text}
        {counter.unit && <span className="unit"> {counter.unit}</span>}
      </p>
      <p className="today">
        Today: <strong>{display(counter, today)}</strong>
        {counter.unit && ` ${counter.unit}`}
      </p>
      <p className="blurb">{counter.blurb}</p>
      <p className="compare">{counter.compare(value)}</p>
    </article>
  )
}
