import { useEffect } from 'react'
import confetti from 'canvas-confetti'
import type { BodyCounter } from '../data/body'
import type { Tier } from '../lib/milestones'
import { countdown, formatInt, formatQty, formatWords } from '../lib/format'

export interface SurpriseEvent {
  id: string
  counter: BodyCounter
  value: number
  tier: Tier
  fact: string
  /** Seconds until it happens, for previews. Undefined for real surprises. */
  previewIn?: number
}

const TIER_LABEL: Record<Tier, string> = {
  small: 'Milestone',
  notable: 'Round number',
  big: 'Big one',
  legendary: 'Once in a lifetime',
}

function palette(hue: number): string[] {
  return [0, 20, 40, 180].map((d) => `hsl(${(hue + d) % 360} 90% 65%)`)
}

function celebrate(tier: Tier, hue: number) {
  const colors = palette(hue)
  const burst = (count: number, spread: number, y = 0.6) =>
    confetti({ particleCount: count, spread, origin: { y }, colors, disableForReducedMotion: true })

  switch (tier) {
    case 'small':
      burst(80, 60)
      break
    case 'notable':
      burst(120, 70)
      setTimeout(() => burst(80, 100), 250)
      break
    case 'big':
      burst(160, 80)
      setTimeout(() => burst(120, 120, 0.5), 300)
      setTimeout(() => burst(120, 120, 0.7), 600)
      break
    case 'legendary': {
      const end = Date.now() + 4000
      const rain = () => {
        confetti({ particleCount: 6, angle: 60, spread: 55, origin: { x: 0 }, colors })
        confetti({ particleCount: 6, angle: 120, spread: 55, origin: { x: 1 }, colors })
        if (Date.now() < end) requestAnimationFrame(rain)
      }
      rain()
      break
    }
  }
}

function valueText(c: BodyCounter, v: number): string {
  if (c.kind === 'count') return formatInt(v)
  return `${formatQty(v, 0)} ${c.unit ?? ''}`.trim()
}

interface Props {
  event: SurpriseEvent
  onClose: () => void
}

export function SurpriseOverlay({ event, onClose }: Props) {
  const { counter, value, tier, fact, previewIn } = event

  useEffect(() => {
    celebrate(tier, counter.hue)
  }, [event.id, tier, counter.hue])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const label = counter.label.toLowerCase()
  const isPreview = previewIn !== undefined

  return (
    <div className="overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div
        className={`surprise tier-${tier}`}
        style={{ '--hue': counter.hue } as React.CSSProperties}
        onClick={(e) => e.stopPropagation()}
      >
        <span className="surprise-icon" aria-hidden="true">
          {counter.emoji}
        </span>
        <p className="tier">{isPreview ? 'Preview' : TIER_LABEL[tier]}</p>
        <h2>{isPreview ? 'Coming up' : 'Surprise!'}</h2>
        <p className="headline">
          {isPreview ? (
            <>
              In {countdown(previewIn)} you will hit <strong>{valueText(counter, value)}</strong> {label}.
            </>
          ) : (
            <>
              You just hit <strong>{valueText(counter, value)}</strong> {label}.
            </>
          )}
        </p>
        {counter.kind === 'count' && value >= 1000 && (
          <p className="words">That is {formatWords(value)}.</p>
        )}
        <p className="fact">{fact}</p>
        <button className="primary" onClick={onClose} autoFocus>
          Carry on
        </button>
      </div>
    </div>
  )
}
