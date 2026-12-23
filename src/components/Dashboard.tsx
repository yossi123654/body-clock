import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { COUNTERS, type BodyCounter } from '../data/body'
import { useDayPhase } from '../hooks/useDayPhase'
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
  type Milestone,
} from '../lib/milestones'
import {
  loadCompact,
  loadNightLog,
  loadSunsetDone,
  saveCompact,
  saveNightLog,
  saveSunsetDone,
  type NightEntry,
} from '../lib/storage'
import { dayKey } from '../lib/sun'
import { Door } from './Door'
import { Icon } from './icons'
import { LedgerRow } from './LedgerRow'
import { MarginLine } from './MarginLine'
import { Masthead } from './Masthead'
import { Plate } from './Plate'
import { Ring } from './Ring'
import { SurpriseOverlay, type SurpriseEvent } from './SurpriseOverlay'
import { Timeline } from './Timeline'

interface Props {
  birth: Date
  onReset: () => void
}

const HERO_ID = 'heartbeats'
const BREATH_ID = 'breaths'
const PLATE_IDS = [BREATH_ID, 'blinks', 'redcells']
const HERO = COUNTERS.find((c) => c.id === HERO_ID)!
const BREATH = COUNTERS.find((c) => c.id === BREATH_ID)!
const PLATES = PLATE_IDS.map((id) => COUNTERS.find((c) => c.id === id)!)
const LEDGER = COUNTERS.filter((c) => c.id !== HERO_ID && !PLATE_IDS.includes(c.id))
const SURPRISE_COUNTERS = COUNTERS.filter((c) => c.kind === 'count')

// The sunset moment: dim and freeze, a short pause, then refill to the live value.
const DIM_MS = 2000
const PAUSE_MS = 700
const REFILL_MS = 1600
const MOMENT_MS = DIM_MS + PAUSE_MS + REFILL_MS

const HOLD_MAX_MS = 90_000
const NOTE_MS = 10_000
const HOLD_NOTE = 'Your heart did not stop. You did not ask it to keep going.'

// A heartbeat trace across the foot of the hero. Each beat is 200 units wide and
// six fit the view. A seventh sits off the right edge so the trace can slide left
// by exactly one beat and loop without a seam.
const BEAT = 'h70 l10 -8 l10 8 h15 l8 12 l12 -70 l12 86 l8 -28 h20 q10 -14 20 0 h15'
const ECG = `M0 80 ${Array(7).fill(BEAT).join(' ')}`

const easeOut = (t: number) => 1 - (1 - t) ** 3

interface Moment {
  start: number
  freezeAt: number
}

interface Hold {
  since: number
  frozen: number
  frozenToday: number
}

function pickFact(c: BodyCounter): string {
  return c.facts[Math.floor(Math.random() * c.facts.length)]
}

function startOfToday(now: number): number {
  const d = new Date(now)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

function formatTime(d: Date): string {
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

export function Dashboard({ birth, onReset }: Props) {
  const now = useNow()
  const second = Math.floor(now / 1000)
  const day = useDayPhase(now)
  const night = day.phase === 'night'
  const nightRef = useRef(night)
  nightRef.current = night

  /* ---- Sunset moment ---------------------------------------------------- */

  const [moment, setMoment] = useState<Moment | null>(null)
  const mountedAt = useRef(now)
  const demo = useRef(new URLSearchParams(window.location.search).get('demo'))
  const [queue, setQueue] = useState<SurpriseEvent[]>([])

  useEffect(() => {
    if (moment) return
    const sunset = day.auto.sunset.getTime()
    const key = dayKey(now)
    const due =
      now >= sunset &&
      now < sunset + 60_000 &&
      loadSunsetDone() !== key &&
      document.visibilityState === 'visible'
    const demoDue = demo.current === 'sunset' && now - mountedAt.current > 1500
    if (due || demoDue) {
      demo.current = null
      if (due) saveSunsetDone(key)
      setQueue([])
      setMoment({ start: now, freezeAt: now })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [second])

  useEffect(() => {
    if (!moment) return
    const t = setTimeout(() => setMoment(null), MOMENT_MS + 50)
    return () => clearTimeout(t)
  }, [moment])

  let displayNow = now
  if (moment) {
    const elapsed = now - moment.start
    if (elapsed < DIM_MS + PAUSE_MS) {
      displayNow = moment.freezeAt
    } else if (elapsed < MOMENT_MS) {
      const p = easeOut((elapsed - DIM_MS - PAUSE_MS) / REFILL_MS)
      displayNow = moment.freezeAt + (now - moment.freezeAt) * p
    }
  }
  const dusk = moment !== null && now - moment.start < DIM_MS

  useEffect(() => {
    if (dusk) document.documentElement.dataset.dusk = '1'
    else delete document.documentElement.dataset.dusk
  }, [dusk])

  /* ---- Values ----------------------------------------------------------- */

  const secondsAlive = Math.max(0, (displayNow - birth.getTime()) / 1000)
  const secondsToday = Math.min(secondsAlive, (displayNow - startOfToday(displayNow)) / 1000)

  const values = useMemo(() => {
    const out: Record<string, number> = {}
    for (const c of COUNTERS) out[c.id] = secondsAlive * c.ratePerSecond
    return out
  }, [secondsAlive])

  /* ---- Surprises -------------------------------------------------------- */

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

  const [nightLog, setNightLog] = useState<NightEntry[]>(() => loadNightLog())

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
    if (!fired.length) return
    if (nightRef.current) {
      // Night: record it, say nothing.
      setNightLog((log) => {
        const entries = [...log, ...fired.map((f) => ({ id: f.counter.id, value: f.value, at: Date.now() }))]
        saveNightLog(entries)
        return entries
      })
    } else {
      setQueue((q) => [...q, ...fired])
    }
  }, [values])

  const dismiss = useCallback(() => setQueue((q) => q.slice(1)), [])

  // Soonest small surprise across counters, for the stamp.
  const soonest = useMemo(() => {
    const next = nextRef.current!
    let best: { counter: BodyCounter; value: number; seconds: number; span: number } | null = null
    for (const c of SURPRISE_COUNTERS) {
      const seconds = (next[c.id] - values[c.id]) / c.ratePerSecond
      // Two counters can land on the same instant (10 blood laps and 100 thoughts
      // line up every two hours). Float noise would then flip the winner on every
      // frame, so a later counter must win by a clear margin.
      if (!best || seconds < best.seconds - 0.05) {
        best = { counter: c, value: next[c.id], seconds, span: surpriseStep(c.ratePerSecond) / c.ratePerSecond }
      }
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

  /* ---- Milestones ------------------------------------------------------- */

  const upcoming = useMemo(
    () => upcomingMilestones(COUNTERS, values, now),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [second],
  )
  const passed = useMemo(() => {
    const cutoff = now - 30 * 86_400_000
    const fromNight: Milestone[] = nightLog
      .filter((e) => e.at > cutoff)
      .flatMap((e) => {
        const counter = COUNTERS.find((c) => c.id === e.id)
        if (!counter) return []
        return [
          {
            counter,
            value: e.value,
            secondsAway: -(now - e.at) / 1000,
            date: new Date(e.at),
            tier: tierOf(e.value),
            night: true,
          },
        ]
      })
    return [...fromNight, ...passedMilestones(COUNTERS, values, now)]
      .sort((a, b) => b.secondsAway - a.secondsAway)
      .slice(0, 6)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [second, nightLog])

  /* ---- Breath ----------------------------------------------------------- */

  const [hold, setHold] = useState<Hold | null>(null)
  const [noteUntil, setNoteUntil] = useState(0)
  const release = useCallback(() => {
    setHold(null)
    setNoteUntil(Date.now() + NOTE_MS)
  }, [])
  const toggleHold = () => {
    if (hold) {
      release()
      return
    }
    setHold({
      since: now,
      frozen: values[BREATH_ID],
      frozenToday: secondsToday * BREATH.ratePerSecond,
    })
  }
  useEffect(() => {
    if (hold && now - hold.since >= HOLD_MAX_MS) release()
  }, [now, hold, release])

  const holdMs = hold ? now - hold.since : 0
  const breathValue = hold ? hold.frozen : values[BREATH_ID]
  const breathToday = hold ? hold.frozenToday : secondsToday * BREATH.ratePerSecond
  const showNote = noteUntil > now

  /* ---- Misc UI state ---------------------------------------------------- */

  const [compact, setCompactState] = useState<boolean>(() => loadCompact())
  const setCompact = (v: boolean) => {
    saveCompact(v)
    setCompactState(v)
  }
  const [showAll, setShowAll] = useState(false)
  const [doorOpen, setDoorOpen] = useState(false)
  const [locStatus, setLocStatus] = useState<'idle' | 'asking' | 'denied'>('idle')
  const askLocation = async () => {
    setLocStatus('asking')
    const ok = await day.requestLocation()
    setLocStatus(ok ? 'idle' : 'denied')
  }

  const [copied, setCopied] = useState(false)
  const days = Math.floor(secondsAlive / 86_400)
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

  const rem = secondsAlive % 86_400
  const clock = `${pad2(rem / 3600)}:${pad2((rem % 3600) / 60)}:${pad2(rem % 60)}`
  const heroValue = values[HERO.id]
  const stampStyle = { '--c': soonest.counter.color } as CSSProperties
  const heroStyle = { '--c': HERO.color } as CSSProperties
  const everything = !night || showAll

  return (
    <main className={`page ${night ? 'night' : ''}`}>
      <Masthead
        still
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
            <button
              className="iconbtn"
              onClick={day.toggle}
              title={night ? 'Day' : 'Night'}
              aria-label={night ? 'Switch to day' : 'Switch to night'}
            >
              <Icon id={night ? 'photons' : 'moon'} size={18} strokeWidth={1.6} />
            </button>
            <button className="btn ghost small" onClick={onReset}>
              Change birthday
            </button>
          </>
        }
      />

      <section className="tile hero" style={heroStyle}>
        <svg className="ecg" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
          <path d={ECG} />
        </svg>
        <div className="hero-copy">
          <p className="kicker">Since {formatDateTime(birth)}</p>
          <p className="hero-num">{formatInt(heroValue)}</p>
          <p className="hero-label">
            <span className="beating">
              <Icon id="heartbeats" size={22} />
            </span>
            heartbeats, and counting
          </p>
          {!night && (
            <p className="lede">
              That is {formatWords(heroValue)}. {HERO.compare(heroValue)}
            </p>
          )}
          <MarginLine now={now} />
        </div>

        {!night && (
          <aside className="next" style={stampStyle}>
            <Ring value={1 - soonest.seconds / soonest.span}>
              <span className="next-time">{countdown(soonest.seconds)}</span>
            </Ring>
            <div className="next-text">
              <span className="caps">Next surprise</span>
              <strong>{formatInt(soonest.value)}</strong>
              <span>{soonest.counter.label.toLowerCase()}</span>
              <button className="btn link" onClick={preview}>
                Preview the moment
              </button>
            </div>
          </aside>
        )}
      </section>

      {everything && (
        <dl className="chips">
          <div>
            <dt className="caps">Days alive</dt>
            <dd>{formatCount(days, compact)}</dd>
          </div>
          <div>
            <dt className="caps">Into today</dt>
            <dd>{clock}</dd>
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
            <dd>{formatCount(breathToday, compact)}</dd>
          </div>
        </dl>
      )}

      <section className="featured">
        {PLATES.map((c) =>
          c.id === BREATH_ID ? (
            <Plate
              key={c.id}
              counter={c}
              value={breathValue}
              today={breathToday}
              compact={compact}
              className={`breath ${hold ? 'holding' : ''}`}
              visual={
                <span className="orb-wrap" aria-hidden="true">
                  <span className="orb halo" />
                  <span className="orb" />
                </span>
              }
              controls={
                <button className="hold" onClick={toggleHold} aria-pressed={hold !== null}>
                  {hold ? (
                    <>
                      Breathe <span className="mono">{countdown(holdMs / 1000)}</span>
                    </>
                  ) : (
                    'Hold your breath'
                  )}
                </button>
              }
              note={
                <>
                  {hold && (
                    <span className="hold-track">
                      <span style={{ width: `${Math.min(100, (holdMs / HOLD_MAX_MS) * 100)}%` }} />
                    </span>
                  )}
                  {showNote && HOLD_NOTE}
                </>
              }
            />
          ) : (
            <Plate
              key={c.id}
              counter={c}
              value={values[c.id]}
              today={secondsToday * c.ratePerSecond}
              compact={compact}
            />
          ),
        )}
      </section>

      {everything && (
        <section className="ledger">
          <div className="section-head">
            <h2 className="display">Everything else</h2>
            <p className="section-sub">What the rest of the factory has shipped so far.</p>
          </div>
          <ul className="tiles">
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
      )}

      {everything && <Timeline upcoming={upcoming} passed={passed} compact={compact} />}

      <footer className="colophon">
        {night ? (
          <button className="btn link" onClick={() => setShowAll((s) => !s)}>
            {showAll ? 'show less' : 'show everything'}
          </button>
        ) : (
          <>
            <div className="colophon-actions">
              <button className="btn ghost" onClick={copyCard}>
                {copied ? 'Copied' : 'Copy my body card'}
              </button>
              <button className="btn ghost reset" onClick={onReset}>
                Change birthday
              </button>
            </div>
            <p className="fineprint">
              Rates are population averages, not measurements. Your real numbers differ, but not by as
              much as you would hope.
            </p>
          </>
        )}
        <p className="fineprint sun-note">
          {day.location ? (
            <>
              Sunset today {formatTime(day.auto.sunset)} · sunrise {formatTime(day.auto.sunrise)}
            </>
          ) : locStatus === 'denied' ? (
            <>Location not available. Sunset is taken as 6:30 PM.</>
          ) : (
            <button className="btn link" onClick={askLocation} disabled={locStatus === 'asking'}>
              {locStatus === 'asking' ? 'finding sunset…' : 'use real sunset for my location'}
            </button>
          )}
        </p>
        <button className="door-link" onClick={() => setDoorOpen(true)}>
          Others have noticed this before →
        </button>
      </footer>

      {!night && queue[0] && <SurpriseOverlay event={queue[0]} onClose={dismiss} />}
      {doorOpen && <Door onClose={() => setDoorOpen(false)} />}
    </main>
  )
}
