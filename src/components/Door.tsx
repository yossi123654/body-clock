import { useEffect } from 'react'
import { PASSAGES } from '../data/door'

interface Props {
  onClose: () => void
}

/** The door: a few short passages, one attribution each. Nothing else. */
export function Door({ onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="overlay quiet" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="door" onClick={(e) => e.stopPropagation()}>
        <ul className="passages">
          {PASSAGES.map((p) => (
            <li key={p.attribution} className="passage">
              <p className="passage-text">{p.text}</p>
              <p className="attribution">{p.attribution}</p>
            </li>
          ))}
        </ul>
        <button className="btn link door-close" onClick={onClose} autoFocus>
          close
        </button>
      </div>
    </div>
  )
}
