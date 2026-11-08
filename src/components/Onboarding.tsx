import { useState, type FormEvent } from 'react'

interface Props {
  onDone: (birth: Date) => void
}

export function Onboarding({ onDone }: Props) {
  const [date, setDate] = useState('')
  const [time, setTime] = useState('12:00')
  const [error, setError] = useState<string | null>(null)

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!date) {
      setError('Pick the day you were born.')
      return
    }
    const d = new Date(`${date}T${time || '12:00'}:00`)
    if (Number.isNaN(d.getTime())) {
      setError('That date does not look right.')
      return
    }
    if (d.getTime() > Date.now()) {
      setError('You have not been born yet. Come back later.')
      return
    }
    if (d.getFullYear() < 1900) {
      setError('Impressive, but pick a year after 1900.')
      return
    }
    setError(null)
    onDone(d)
  }

  return (
    <main className="onboarding">
      <div className="onboarding-inner">
        <p className="eyebrow">Bodyclock</p>
        <h1>You are a factory that never closes.</h1>
        <p className="lede">
          Your heart, lungs, blood and skin have been working every second since you were born.
          Tell us when the factory opened, and watch what it has been doing while you weren't looking.
        </p>
        <form onSubmit={submit} className="birth-form">
          <label>
            <span>Born on</span>
            <input
              type="date"
              value={date}
              max={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>
          <label>
            <span>Around (optional)</span>
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </label>
          <button type="submit" className="primary">
            Open the counters
          </button>
          {error && <p className="error">{error}</p>}
        </form>
        <p className="fineprint">Stays on this device. Nothing is sent anywhere.</p>
      </div>
    </main>
  )
}
