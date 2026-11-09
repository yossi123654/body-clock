import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { COUNTERS, type BodyCounter } from '../data/body'
import { useNow } from '../hooks/useNow'
import {
  countdown,
  formatCount,
  formatDateTime,
  formatInt,
  formatQty,
  formatWords,
  pad2,
} from '../lib/format'
import {
  nextMultiple,
  passedMilestones,
  surpriseStep,
  tierOf,
  upcomingMilestones,
} from '../lib/milestones'
import { loadCompact, saveCompact } from '../lib/storage'
import { Icon } from './icons'
import { LedgerRow } from './LedgerRow'
import { Masthead } from './Masthead'
import { Plate } from './Plate'
import { SurpriseOverlay, type SurpriseEvent } from './SurpriseOverlay'
import { Timeline } from './Timeline'

interface Props {
  birth: Date
  onReset: () => void
}

const HERO_ID = 'heartbeats'
const PLATE_IDS = ['breaths', 'blinks', 'redcells']
const HERO = COUNTERS.find((c) => c.id === HERO_ID)!
const PLATES = PLATE_IDS.map((id) => COUNTERS.find((c) => c.id === id)!)
const LEDGER = COUNTERS.filter((c) => c.id !== HERO_ID && !PLATE_IDS.includes(c.id))
const SURPRISE_COUNTERS = COUNTERS.filter((c) => c.kind === 'count')

function pickFact(c: BodyCounter): string {
  return c.facts[Math.floor(Math.random() * c.facts.length)]
}

function startOfToday(now: number): number {
  const d = new Date(now)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export function Dashboard({ birth, onReset }: Props) {
  const now = useNow()
  const secondsAlive = Math.max(0, (now - birth.getTime()) / 1000)
  const secondsToday = Math.min(secondsAlive, (now - startOfToday(now)) / 1000)

  const values = useMemo(() => {
    const out: Record<string, number> = {}
    for (const c of COUNTERS) out[c.id] = secondsAlive * c.ratePerSecond
    return out
  }, [secondsAlive])

  // Next small-surprise target per counter. Set once from the current value so
  // we never replay a lifetime of milestones on load.
  const nextRef = useRef<Record<string, number> | null>(null)
  if (nextRef.current === null) {
    const init: Record<string, number> = {}
    for (const c of SURPRISE_COUNTERS) {
      init[c.id] = nextMultiple(values[c.id], surpriseStep(c.ratePerSecond))
    }
    nextRef.current = init
  }

  const [queue, setQueue] = useState<SurpriseEvent[]>([])
  const [compact, setCompactState] = useState<boolean>(() => loadCompact())
  const setCompact = (v: boolean) => {
    saveCompact(v)
    setCompactState(v)
  }

  useEffect(() => {
    const next = nextRef.current
    if (!next) return
    const fired: SurpriseEvent[] = []
    for (const c of SURPRISE_COUNTERS) {
      const v = values[c.id]
      if (v >= next[c.id]) {
        const hit = next[c.id]
        fired.push({
          id: `${c.id}-${hit}`,
          counter: c,
          value: hit,
          tier: tierOf(hit),
          fact: pickFact(c),
        })
        next[c.id] = nextMultiple(v, surpriseStep(c.ratePerSecond))
      }
    }
    if (fired.length) setQueue((q) => [...q, ...fired])
  }, [values])

  const dismiss = useCallback(() => setQueue((q) => q.slice(1)), [])

  // Soonest small surprise across counters, for the stamp.
  const soonest = useMemo(() => {
    const next = nextRef.current!
    let best: { counter: BodyCounter; value: number; seconds: number } | null = null
    for (const c of SURPRISE_COUNTERS) {
      const seconds = (next[c.id] - values[c.id]) / c.ratePerSecond
      if (!best || seconds < best.seconds) best = { counter: c, value: next[c.id], seconds }
    }
    return best!
  }, [values])

  const preview = () => {
    setQueue((q) => [
      ...q,
      {
        id: `preview-${Date.now()}`,
        counter: soonest.counter,
        value: soonest.value,
        tier: tierOf(soonest.value),
        fact: pickFact(soonest.counter),
        previewIn: soonest.seconds,
      },
    ])
  }

  // Big-picture milestones only need refreshing once a second.
  const second = Math.floor(now / 1000)
  const upcoming = useMemo(
    () => upcomingMilestones(COUNTERS, values, now),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [second],
  )
  const passed = useMemo(
    () => passedMilestones(COUNTERS, values, now),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [second],
  )

  const days = Math.floor(secondsAlive / 86_400)
  const rem = secondsAlive % 86_400
  const clock = `${pad2(rem / 3600)}:${pad2((rem % 3600) / 60)}:${pad2(rem % 60)}`
  const heroValue = values[HERO.id]

  const [copied, setCopied] = useState(false)
  const copyCard = async () => {
    const lines = COUNTERS.map((c) => {
      const v = values[c.id]
      const text = c.kind === 'count' ? formatInt(v) : `${formatQty(v, 1)} ${c.unit}`
      return `${c.emoji} ${c.label}: ${text}`
    })
    const text = [`My body so far, after ${formatInt(days)} days alive:`, '', ...lines].join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard may be blocked. Nothing else to do.
    }
  }

  const stampStyle = { '--c': soonest.counter.color } as CSSProperties
  const heroStyle = { '--c': HERO.color } as CSSProperties

  return (
    <main className="page">
      <Masthead
        seconds={(now / 1000) % 60}
        right={
          <>
            <div className="seg" role="group" aria-label="Number format">
              <button className={compact ? 'on' : ''} onClick={() => setCompact(true)}>
                Short
              </button>
              <button className={compact ? '' : 'on'} onClick={() => setCompact(false)}>
                Exact
              </button>
            </div>
            <button className="btn ghost small" onClick={onReset}>
              Change birthday
            </button>
          </>
        }
      />

      <section className="hero" style={heroStyle}>
        <div className="hero-copy">
          <p className="kicker">Since {formatDateTime(birth)}</p>
          <p className="hero-num">{formatInt(heroValue)}</p>
          <p className="hero-label">
            <Icon id="heartbeats" size={22} className="pulse" />
            heartbeats, and counting
          </p>
          <p className="lede">
            That is {formatWords(heroValue)}. {HERO.compare(heroValue)}
          </p>
        </div>

        <aside className="stamp-wrap">
          <div className="stamp" style={stampStyle}>
            <span className="caps stamp-kicker">Next surprise</span>
            <span className="stamp-time">{countdown(soonest.seconds)}</span>
            <span className="stamp-what">
              {formatInt(soonest.value)}
              <br />
              {soonest.counter.label.toLowerCase()}
            </span>
          </div>
          <button className="btn link" onClick={preview}>
            Preview the moment
          </button>
        </aside>
      </section>

      <dl className="strip">
        <div>
          <dt className="caps">Days alive</dt>
          <dd>{formatCount(days, compact)}</dd>
        </div>
        <div>
          <dt className="caps">Into today</dt>
          <dd className="mono">{clock}</dd>
        </div>
        <div>
          <dt className="caps">Heartbeats today</dt>
          <dd>{formatCount(secondsToday * HERO.ratePerSecond, compact)}</dd>
        </div>
        <div>
          <dt className="caps">Blood laps today</dt>
          <dd>{formatCount(secondsToday / 60, compact)}</dd>
        </div>
        <div>
          <dt className="caps">Breaths today</dt>
          <dd>{formatCount(secondsToday * 0.25, compact)}</dd>
        </div>
      </dl>

      <section className="plates">
        {PLATES.map((c, i) => (
          <Plate
            key={c.id}
            counter={c}
            value={values[c.id]}
            today={secondsToday * c.ratePerSecond}
            index={i + 1}
            compact={compact}
          />
        ))}
      </section>

      <section className="ledger">
        <div className="section-head">
          <h2 className="display">The ledger</h2>
          <p className="section-sub">Everything else the factory has shipped, line by line.</p>
        </div>
        <ul>
          {LEDGER.map((c) => (
            <LedgerRow
              key={c.id}
              counter={c}
              value={values[c.id]}
              today={secondsToday * c.ratePerSecond}
              compact={compact}
            />
          ))}
        </ul>
      </section>

      <Timeline upcoming={upcoming} passed={passed} compact={compact} />

      <footer className="colophon">
        <div className="colophon-actions">
          <button className="btn ghost" onClick={copyCard}>
            {copied ? 'Copied' : 'Copy my body card'}
          </button>
          <button className="btn ghost reset" onClick={onReset}>
            Change birthday
          </button>
        </div>
        <p className="fineprint">
          Plate notes. Rates are population averages, not measurements. Your real numbers differ,
          but not by as much as you would hope.
        </p>
      </footer>

      {queue[0] && <SurpriseOverlay event={queue[0]} onClose={dismiss} />}
    </main>
  )
}
