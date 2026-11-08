import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { COUNTERS, type BodyCounter } from '../data/body'
import { useNow } from '../hooks/useNow'
import { countdown, formatInt, formatQty, pad2 } from '../lib/format'
import {
  nextMultiple,
  passedMilestones,
  surpriseStep,
  tierOf,
  upcomingMilestones,
} from '../lib/milestones'
import { CounterCard } from './CounterCard'
import { SurpriseOverlay, type SurpriseEvent } from './SurpriseOverlay'
import { Timeline } from './Timeline'

interface Props {
  birth: Date
  onReset: () => void
}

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

  // Soonest small surprise across counters, for the countdown bar.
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

  return (
    <main className="dashboard">
      <header className="top">
        <div>
          <p className="eyebrow">Bodyclock</p>
          <h1>
            Alive for <span className="num-inline">{formatInt(days)}</span> days{' '}
            <span className="clock">{clock}</span>
          </h1>
          <p className="lede">Everything your body did while you weren't looking.</p>
        </div>
        <button className="ghost" onClick={onReset}>
          Change birthday
        </button>
      </header>

      <section className="next-surprise" style={{ '--hue': soonest.counter.hue } as React.CSSProperties}>
        <span className="ns-icon" aria-hidden="true">
          {soonest.counter.emoji}
        </span>
        <div>
          <p className="ns-label">Next surprise in</p>
          <p className="ns-time">{countdown(soonest.seconds)}</p>
        </div>
        <p className="ns-what">
          Your <strong>{formatInt(soonest.value)}</strong> {soonest.counter.label.toLowerCase()}. Keep this tab open.
        </p>
        <button className="ghost small" onClick={preview}>
          Preview
        </button>
      </section>

      <section className="grid">
        {COUNTERS.map((c) => (
          <CounterCard
            key={c.id}
            counter={c}
            value={values[c.id]}
            today={secondsToday * c.ratePerSecond}
          />
        ))}
      </section>

      <Timeline upcoming={upcoming} passed={passed} />

      <footer>
        <button className="ghost" onClick={copyCard}>
          {copied ? 'Copied' : 'Copy my body card'}
        </button>
        <p className="fineprint">
          Rates are population averages, not measurements. Your real numbers differ, but not by as much as
          you would hope.
        </p>
      </footer>

      {queue[0] && <SurpriseOverlay event={queue[0]} onClose={dismiss} />}
    </main>
  )
}
