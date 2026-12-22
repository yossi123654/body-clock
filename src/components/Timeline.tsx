import type { CSSProperties } from 'react'
import type { Milestone } from '../lib/milestones'
import { formatCount, formatQuantity, humanDuration } from '../lib/format'
import { Icon } from './icons'

interface Props {
  upcoming: Milestone[]
  passed: Milestone[]
  compact: boolean
}

function valueText(m: Milestone, compact: boolean): string {
  const c = m.counter
  if (c.kind === 'count') return formatCount(m.value, compact)
  return `${formatQuantity(m.value, 0, compact)} ${c.unit ?? ''}`.trim()
}

function shortDate(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function Row({ m, past, compact }: { m: Milestone; past: boolean; compact: boolean }) {
  const style = { '--c': m.counter.color } as CSSProperties
  const when = past
    ? `${humanDuration(-m.secondsAway)} ago`
    : m.secondsAway < 60
      ? 'any second now'
      : `in ${humanDuration(m.secondsAway)}`
  return (
    <li className={`al-row tier-${m.tier}`} style={style}>
      <span className="chip-ico">
        <Icon id={m.counter.id} size={18} />
      </span>
      <span className="al-body">
        <span className="al-value">
          {valueText(m, compact)} <span className="al-label">{m.counter.label.toLowerCase()}</span>
        </span>
        <span className="al-when">
          {when}
          {m.night && <span className="tag"> · happened at night</span>}
          {m.tier === 'legendary' && <em> · once in a lifetime</em>}
        </span>
      </span>
      <span className="al-date">{shortDate(m.date)}</span>
    </li>
  )
}

export function Timeline({ upcoming, passed, compact }: Props) {
  return (
    <section className="almanac">
      <div className="tile al-col">
        <h2 className="display">Coming up</h2>
        <p className="section-sub">Round numbers your body is heading toward. Mark your calendar.</p>
        <ul>
          {upcoming.map((m) => (
            <Row key={`${m.counter.id}-${m.value}`} m={m} past={false} compact={compact} />
          ))}
        </ul>
      </div>
      <div className="tile al-col past">
        <h2 className="display">Already behind you</h2>
        <p className="section-sub">Milestones that passed without a single candle.</p>
        <ul>
          {passed.map((m) => (
            <Row key={`${m.counter.id}-${m.value}-${m.date.getTime()}`} m={m} past compact={compact} />
          ))}
        </ul>
      </div>
    </section>
  )
}
