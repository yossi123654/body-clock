import { useEffect, type CSSProperties } from 'react'
import confetti from 'canvas-confetti'
import type { BodyCounter } from '../data/body'
import type { Tier } from '../lib/milestones'
import { countdown, formatInt, formatQty, formatWords } from '../lib/format'
import { Icon } from './icons'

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
  big: 'A big one',
  legendary: 'Once in a lifetime',
}

function celebrate(tier: Tier, color: string) {
  const colors = [color, '#1C1A17', '#C58A12', '#F6F1E8', color]
  const burst = (count: number, spread: number, y = 0.6) =>
    confetti({
      particleCount: count,
      spread,
      origin: { y },
      colors,
      scalar: 0.9,
      disableForReducedMotion: true,
    })

  switch (tier) {
    case 'small':
      burst(70, 55)
      break
    case 'notable':
      burst(110, 70)
      setTimeout(() => burst(70, 100), 250)
      break
    case 'big':
      burst(150, 80)
      setTimeout(() => burst(110, 120, 0.5), 300)
      setTimeout(() => burst(110, 120, 0.7), 600)
      break
    case 'legendary': {
      const end = Date.now() + 4000
      const rain = () => {
        confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 }, colors })
        confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 }, colors })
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
    celebrate(tier, counter.color)
  }, [event.id, tier, counter.color])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const label = counter.label.toLowerCase()
  const isPreview = previewIn !== undefined
  const style = { '--c': counter.color } as CSSProperties

  return (
    <div className="overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div className={`cert tier-${tier}`} style={style} onClick={(e) => e.stopPropagation()}>
        <div className="cert-inner">
          <div className="seal" aria-hidden="true">
            <svg viewBox="0 0 100 100" className="seal-text">
              <defs>
                <path id="seal-path" d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0" />
              </defs>
              <text>
                <textPath href="#seal-path" startOffset="0">
                  {isPreview ? 'PREVIEW · PREVIEW · PREVIEW · ' : 'BODYCLOCK · MILESTONE · '}
                </textPath>
              </text>
            </svg>
            <Icon id={counter.id} size={30} strokeWidth={1.4} />
          </div>
          <p className="kicker">{isPreview ? 'A preview of what is coming' : TIER_LABEL[tier]}</p>
          <h2 className="display cert-title">{isPreview ? 'Coming up' : 'Surprise.'}</h2>
          <p className="cert-number">{valueText(counter, value)}</p>
          <p className="cert-label">
            {isPreview ? (
              <>
                {label}, in <strong>{countdown(previewIn)}</strong>
              </>
            ) : (
              <>{label}, just now</>
            )}
          </p>
          {counter.kind === 'count' && value >= 1000 && (
            <p className="cert-words">That is {formatWords(value)}.</p>
          )}
          <p className="cert-fact">{fact}</p>
          <button className="btn ink" onClick={onClose} autoFocus>
            Carry on
          </button>
        </div>
      </div>
    </div>
  )
}
