import { LINES, LINE_INTERVAL } from '../data/lines'

interface Props {
  now: number
}

/** The line: one quiet sentence, changing every few minutes, never on a tick. */
export function MarginLine({ now }: Props) {
  const index = Math.floor(now / LINE_INTERVAL) % LINES.length
  return (
    <p className="margin-line" key={index}>
      {LINES[index]}
    </p>
  )
}
