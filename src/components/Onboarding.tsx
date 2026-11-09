import { useState, type FormEvent } from 'react'
import { Dial } from './Dial'
import { Masthead } from './Masthead'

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

  const seconds = new Date().getSeconds()

  return (
    <main className="page cover">
      <Masthead />
      <section className="cover-grid">
        <div className="cover-copy">
          <p className="kicker">No. 1 · An almanac of the invisible</p>
          <h1 className="display">
            You are a factory
            <br />
            that never closes.
          </h1>
          <p className="lede">
            Your heart, lungs, blood and skin have been at work every second since the day you were
            born. Tell the almanac when the factory opened, and read what it has been doing while you
            weren't looking.
          </p>
          <form onSubmit={submit} className="birth-form">
            <label className="field">
              <span className="caps">Born on</span>
              <input
                type="date"
                value={date}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span className="caps">Around (optional)</span>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </label>
            <button type="submit" className="btn ink">
              Open the almanac
            </button>
            {error && <p className="error">{error}</p>}
          </form>
          <p className="fineprint">Stays on this device. Nothing is sent anywhere.</p>
        </div>
        <figure className="cover-art">
          <Dial size={340} seconds={seconds} />
          <figcaption>
            Fig. 1 · One lap a minute.
            <br />
            Same as your blood.
          </figcaption>
        </figure>
      </section>
    </main>
  )
}
