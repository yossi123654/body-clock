import type { CSSProperties } from 'react'
import type { Milestone } from '../lib/milestones'
import { formatDate, formatInt, formatQty, humanDuration } from '../lib/format'

interface Props {
  upcoming: Milestone[]
  passed: Milestone[]
}

function valueText(m: Milestone): string {
  const c = m.counter
  if (c.kind === 'count') return formatInt(m.value)
  return `${formatQty(m.value, 0)} ${c.unit ?? ''}`.trim()
}

function Row({ m, past }: { m: Milestone; past: boolean }) {
  const style = { '--hue': m.counter.hue } as CSSProperties
  const when = past
    ? `${humanDuration(-m.secondsAway)} ago`
    : m.secondsAway < 60
      ? 'any second now'
      : `in ${humanDuration(m.secondsAway)}`
  return (
    <li className={`tl-row tier-${m.tier}`} style={style}>
      <span className="tl-icon" aria-hidden="true">
        {m.counter.emoji}
      </span>
      <span className="tl-body">
        <span className="tl-value">
          {valueText(m)} <span className="tl-label">{m.counter.label.toLowerCase()}</span>
        </span>
        <span className="tl-when">
          {when} · {formatDate(m.date)}
        </span>
      </span>
      {m.tier === 'legendary' && <span className="badge">★</span>}
    </li>
  )
}

export function Timeline({ upcoming, passed }: Props) {
  return (
    <section className="timeline">
      <div>
        <h2>Coming up</h2>
        <p className="section-sub">Round numbers your body is heading toward. Mark your calendar.</p>
        <ul>
          {upcoming.map((m) => (
            <Row key={`${m.counter.id}-${m.value}`} m={m} past={false} />
          ))}
        </ul>
      </div>
      <div>
        <h2>Already behind you</h2>
        <p className="section-sub">Milestones that passed without a single candle.</p>
        <ul>
          {passed.map((m) => (
            <Row key={`${m.counter.id}-${m.value}`} m={m} past />
          ))}
        </ul>
      </div>
    </section>
  )
}
