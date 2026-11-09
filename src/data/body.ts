export type CounterKind = 'count' | 'quantity'

export interface BodyCounter {
  id: string
  label: string
  emoji: string
  /** Print-style accent color. */
  color: string
  kind: CounterKind
  /** Average rate per second of life, sleep included. */
  ratePerSecond: number
  /** Unit for quantities. Counts have none. */
  unit?: string
  /** Decimals shown for quantities. */
  decimals?: number
  /** Short line under the number. */
  blurb: string
  /** Makes the number tangible. */
  compare: (value: number) => string
  /** One is picked at random when a milestone fires. */
  facts: string[]
  motion?: 'pulse' | 'breathe' | 'blink' | 'spin' | 'drift'
}

const DAY = 86_400

const fmt = (n: number, d = 0) =>
  n.toLocaleString('en-US', { maximumFractionDigits: d })

export const COUNTERS: BodyCounter[] = [
  {
    id: 'heartbeats',
    label: 'Heartbeats',
    emoji: '❤️',
    color: '#A3312F',
    kind: 'count',
    ratePerSecond: 72 / 60,
    blurb: 'About 72 a minute, every minute, since before you were born.',
    compare: (v) =>
      `A blue whale's heart would need ${fmt(v / (8 * 60 * 24 * 365))} years to beat this many times.`,
    facts: [
      "A hummingbird's heart beats about 1,200 times a minute. A blue whale's, about 8. Yours sits almost exactly between them.",
      'Your heart generates enough pressure to squirt blood about 9 meters. Please do not test this.',
      'The heart has its own electrical system. It keeps beating for a while even outside the body.',
      'Over a lifetime your heart pumps enough blood to fill about three oil supertankers.',
    ],
    motion: 'pulse',
  },
  {
    id: 'breaths',
    label: 'Breaths',
    emoji: '🌬️',
    color: '#2F5D8A',
    kind: 'count',
    ratePerSecond: 15 / 60,
    blurb: 'Roughly one every four seconds. You just took one.',
    compare: (v) =>
      `That is ${fmt(v * 0.5)} liters of air, enough to fill ${fmt(
        (v * 0.5) / 2_800_000,
        1,
      )} hot-air balloons.`,
    facts: [
      'Each breath moves about half a liter of air. Some of its molecules were once breathed by Julius Caesar.',
      'You breathe out about a kilogram of carbon dioxide a day. Most weight you ever lose leaves through your lungs.',
      'You never breathe through both nostrils equally. They take turns every few hours.',
    ],
    motion: 'breathe',
  },
  {
    id: 'blinks',
    label: 'Blinks',
    emoji: '👁️',
    color: '#5E4B8B',
    kind: 'count',
    ratePerSecond: 0.2,
    blurb: 'Every 3 to 5 seconds while awake. You did not notice the last one.',
    compare: (v) => `Each lasts a tenth of a second. You have spent ${fmt(v * 0.1 / DAY, 1)} days mid-blink.`,
    facts: [
      'Your brain pauses visual processing during a blink, so you never notice the darkness.',
      'Over a day your eyes are closed for about half an hour while you are awake.',
      'Babies blink only once or twice a minute. Nobody is entirely sure why.',
    ],
    motion: 'blink',
  },
  {
    id: 'redcells',
    label: 'Red blood cells made',
    emoji: '🩸',
    color: '#B9412E',
    kind: 'count',
    ratePerSecond: 2_400_000,
    blurb: 'About 2.4 million new ones every second, built in your bone marrow.',
    compare: (v) =>
      `Lined up, they would reach the Moon ${fmt((v * 7.5e-6) / 3.844e8, 0)} times.`,
    facts: [
      'A red blood cell lives about 120 days and makes roughly 170,000 laps of your body.',
      'Red blood cells have no nucleus. They throw it out to make room for more oxygen.',
      'The red blood cells in your body right now, laid in a line, would wrap the Earth about four times.',
    ],
    motion: 'drift',
  },
  {
    id: 'skin',
    label: 'Skin cells shed',
    emoji: '✨',
    color: '#B48A2C',
    kind: 'count',
    ratePerSecond: 35_000 / 60,
    blurb: 'Tens of thousands a minute, drifting off you right now.',
    compare: (v) =>
      `About ${fmt((v / (35_000 / 60) / DAY) * 1.5 / 1000, 1)} kg of former you, now dust.`,
    facts: [
      'A good share of the dust in your home is former you.',
      'Your entire outer skin layer is replaced about every month.',
      'The skin you had this time last year is gone. All of it.',
    ],
    motion: 'drift',
  },
  {
    id: 'laps',
    label: 'Blood laps of your body',
    emoji: '🔄',
    color: '#C2663A',
    kind: 'count',
    ratePerSecond: 1 / 60,
    blurb: 'A full circuit, heart to toes and back, about once a minute.',
    compare: () => 'Each lap visits all 37 trillion of your cells.',
    facts: [
      'Blood leaves the heart at about a meter per second and crawls through capillaries slower than a millimeter per second.',
      'Your blood vessels, laid end to end, would stretch about 100,000 kilometers. Two and a half times around the Earth.',
    ],
    motion: 'spin',
  },
  {
    id: 'pumped',
    label: 'Blood pumped',
    emoji: '🫀',
    color: '#8C2F5C',
    kind: 'quantity',
    unit: 'L',
    decimals: 1,
    ratePerSecond: 5 / 60,
    blurb: 'About 5 liters a minute at rest. The same 5 liters, over and over.',
    compare: (v) => `Enough to fill ${fmt(v / 2_500_000, 1)} Olympic swimming pools.`,
    facts: [
      'Your heart pumps about 7,500 liters a day. A small road tanker, every single day.',
      'In a lifetime the heart does the work of lifting a battleship out of the water.',
    ],
    motion: 'pulse',
  },
  {
    id: 'photons',
    label: 'Photons you have emitted',
    emoji: '🔆',
    color: '#C58A12',
    kind: 'count',
    ratePerSecond: 15,
    blurb: 'You glow. About a thousand times too faintly to see.',
    compare: (v) => `A candle gives off this many photons in about ${fmt(v / 1e17 * 1e9, 0)} nanoseconds.`,
    facts: [
      'Your body emits visible light, brightest in the late afternoon and dimmest late at night.',
      'The glow comes from chemical reactions in your cells leaking a little energy as light.',
    ],
    motion: 'pulse',
  },
  {
    id: 'saccades',
    label: 'Eye jumps',
    emoji: '👀',
    color: '#2E7D74',
    kind: 'count',
    ratePerSecond: 2,
    blurb: 'Your eyes leap 3 to 4 times a second. You are blind during each leap.',
    compare: (v) => `Added up, that is ${fmt(v * 0.03 / 3600, 0)} hours of not seeing anything at all.`,
    facts: [
      'Eye jumps are the fastest movements your body makes, up to 900 degrees per second.',
      'You are effectively blind during each jump. Your brain fills the gap with a guess.',
    ],
    motion: 'drift',
  },
  {
    id: 'thoughts',
    label: 'Thoughts',
    emoji: '💭',
    color: '#6A5A9E',
    kind: 'count',
    ratePerSecond: 6_000 / DAY,
    blurb: 'About 6,000 a day, by one estimate. Most of them repeats.',
    compare: () => 'Most were repeats. Some were new. One of them led you here.',
    facts: [
      "Researchers who tracked 'thought worms' in brain scans counted about 6,000 transitions a day.",
      'Most of what you thought today, you also thought yesterday.',
    ],
    motion: 'drift',
  },
  {
    id: 'swallows',
    label: 'Swallows',
    emoji: '🫗',
    color: '#3C7A9A',
    kind: 'count',
    ratePerSecond: 600 / DAY,
    blurb: 'About once a minute awake, almost never asleep.',
    compare: () => 'Each one closes your airway for half a second. You cannot breathe and swallow at once.',
    facts: [
      'You swallow about once a minute while awake, and almost never while asleep.',
      'Swallowing closes your airway for about half a second.',
    ],
  },
  {
    id: 'toots',
    label: 'Toots',
    emoji: '💨',
    color: '#5F7A3A',
    kind: 'count',
    ratePerSecond: 14 / DAY,
    blurb: 'About 14 a day. Yes, you too.',
    compare: (v) => `Roughly ${fmt(v * 0.035, 0)} liters of gas, about ${fmt(v * 0.035 / 3, 0)} party balloons.`,
    facts: [
      'The average person passes about half a liter of gas a day, in roughly 14 installments.',
      'Gas moves through the gut at about 3 meters per hour.',
    ],
  },
  {
    id: 'hair',
    label: 'Hair grown',
    emoji: '💇',
    color: '#8A5A2B',
    kind: 'quantity',
    unit: 'm',
    decimals: 6,
    ratePerSecond: 0.35e-3 / DAY,
    blurb: 'A single hair, if it never broke, growing about a centimeter a month.',
    compare: (v) => `About ${fmt(v / 3, 1)} stories tall. Times 100,000 hairs on your head.`,
    facts: [
      'Hair is one of the fastest-growing tissues in your body, second only to bone marrow.',
      'All the hairs on your head together grow about a kilometer a month.',
    ],
  },
  {
    id: 'exhaled',
    label: 'Mass breathed out',
    emoji: '⚖️',
    color: '#4E6B5E',
    kind: 'quantity',
    unit: 'kg',
    decimals: 5,
    ratePerSecond: 1 / 60 / 1000,
    blurb: 'About a gram a minute leaves you as carbon dioxide and water vapor.',
    compare: (v) => `The mass of ${fmt(v / 70, 0)} adult humans, exhaled atom by atom.`,
    facts: [
      'When you lose fat, 84 percent of it leaves as carbon dioxide through your lungs.',
      'You weigh slightly less after a long exhale. Slightly.',
    ],
  },
  {
    id: 'saliva',
    label: 'Saliva made',
    emoji: '💧',
    color: '#3A8AA5',
    kind: 'quantity',
    unit: 'L',
    decimals: 5,
    ratePerSecond: 1.5 / DAY,
    blurb: 'About a liter and a half a day, swallowed a sip at a time.',
    compare: (v) => `About ${fmt(v / 150, 0)} bathtubs full.`,
    facts: [
      'Saliva contains a natural painkiller called opiorphin, stronger than morphine by weight.',
      'You will make enough saliva in a lifetime to fill about two backyard swimming pools.',
    ],
  },
]
