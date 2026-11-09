# Bodyclock

A small web app that surprises people with their own bodies.

Enter your birth date and watch live counters of everything your body has done since then
without asking you: heartbeats, breaths, blinks, red blood cells built, skin cells shed,
blood laps completed, photons emitted, and more. When a counter crosses a round number the
app fires a celebration and a fact. It also predicts when your next big milestones will
happen, like your two billionth heartbeat, and shows the ones that already passed unnoticed.

Working title. Nothing is sent anywhere; the birth date lives in the browser.

## Design

An almanac on paper: warm off-white background with a faint grain, ink text, Fraunces for
display type and the live numerals, Inter for everything else. Monoline SVG icons drawn per
counter, a clock-face brand mark, a postmark-style countdown to the next surprise, and a
certificate with a rotating seal when a milestone fires. Light theme only.

Numbers are shown short by default (956M, 2.76Q) with a Short / Exact switch in the masthead.
The hero heartbeat count always shows every digit so you can watch it tick.

## Stack

- Vite 8, React 19, TypeScript 7
- canvas-confetti for the celebrations
- Plain CSS, no UI framework. Fonts from Google Fonts.

## Run it

```sh
npm install
npm run dev
```

Build for production with `npm run build`; the output is in `dist/`.

## How the surprises work

- Every counter has an average rate per second of life (`src/data/body.ts`).
- Small surprises fire when a count crosses a multiple of a power of ten chosen so that each
  counter produces at most one surprise every 10 to 100 minutes (`src/lib/milestones.ts`).
  Targets are set when the page loads, so nothing from the past is replayed.
- Big milestones are the next one- and two-significant-digit numbers for each counter, with
  the date they will be reached.
- Tiers: a number with one significant digit is "once in a lifetime", two is "big",
  three is "round number", anything else is a plain milestone. Confetti scales with the tier.

## Ideas not built yet

- Share a card as an image
- Notifications when a big milestone is hours away
- Sync two people's heartbeats on two phones
- Blink counter via the front camera
- Phone app wrapper with Capacitor
