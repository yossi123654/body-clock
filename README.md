# Bodyclock

A small web app that surprises people with their own bodies.

Enter your birth date and watch live counters of everything your body has done since then
without asking you: heartbeats, breaths, blinks, red blood cells built, skin cells shed,
blood laps completed, photons emitted, and more. When a counter crosses a round number the
app fires a celebration and a fact. It also predicts when your next big milestones will
happen, like your two billionth heartbeat, and shows the ones that already passed unnoticed.

**Live demo: [bodyclock.vercel.app](https://bodyclock.vercel.app)**

[![Buy me a beer](https://img.shields.io/badge/Buy%20me%20a%20beer-%F0%9F%8D%BA-FFDD00?style=for-the-badge)](https://buymeacoffee.com/yossipardo)

Bodyclock is open source under the MIT licence, and contributions are welcome. See
[Contributing](#contributing) below.

Working title. Nothing is sent anywhere; the birth date lives in the browser.

## Screenshots

![The day view: a live heartbeat count with a countdown to the next surprise](docs/screenshots/day.jpg)

| The other counters | A surprise moment |
| --- | --- |
| ![Tiles for skin cells, blood laps, photons, thoughts and more](docs/screenshots/counters.jpg) | ![A celebration card when a counter crosses a round number](docs/screenshots/surprise.jpg) |

| Night | Phone |
| --- | --- |
| ![The quieter night view in warm sand tones](docs/screenshots/night.jpg) | <img src="docs/screenshots/phone.jpg" alt="The day view on a phone" width="260"> |

## Design

Light, luminous and quiet. A warm white page with soft colour washes, rounded frosted tiles
tinted by each counter's colour, Fraunces in a light weight for the numerals and Inter for the
rest. The hero carries the heartbeat count over a hospital-style heartbeat trace with a slow sweeping dot, beside a small beating heart, with a ring counting
down to the next surprise. The breaths tile holds a slowly breathing orb. Smaller tiles show a
bar toward their next round number. At night the page turns to a lamp-lit sand tone.

Numbers are shown short by default (956M, 2.76Q) with a Short / Exact switch in the masthead.
The hero heartbeat count always shows every digit so you can watch it tick. Light theme only,
with a darker paper tone at night.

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

## Three layers

- **Layer 0, the counters.** The bare numbers, their labels, the facts, the surprises. Day mode.
- **Layer 1, the line.** One short neutral sentence under the hero count, changing every four
  minutes, never on a tick (`src/data/lines.ts`). No author, no emphasis. A margin note.
- **Layer 2, the door.** A small text link at the very bottom, "Others have noticed this
  before". It opens a plain overlay with three short passages and one-line attributions
  (`src/data/door.ts`). Nothing else. It does not animate and it does not push.

## Day and night

- **Day** (sunrise to sunset): everything above. Confetti, tiers, facts, comparisons, copy card.
- **Sunset** (once a day, within a minute of sunset, only if the tab is open): the paper darkens
  for two seconds, every counter freezes, a short pause, then the counters refill to the live
  value and carry on. No sound, no text, no confetti. If the tab was closed at sunset, nothing
  happens on next open. Append `?demo=sunset` to the URL to see it on load.
- **Night** (sunset to sunrise): lamp-lit paper. Only the hero count, the three plates, the line,
  and a "show everything" link for the rest. No facts, no comparisons, no surprises. Milestones
  that fall at night are recorded silently and show up next morning under "Already behind you"
  tagged "happened at night".
- Sunset and sunrise come from the device clock and, if you tap "use real sunset for my
  location" in the footer, from your position (`src/lib/sun.ts`). Otherwise 6:30 AM and 6:30 PM.
- The sun/moon button in the masthead switches modes by hand. Tapping it again returns to the
  clock.

## Breath

The breaths plate holds an orb with a slow rise and fall on an eight second cycle. Only it,
the beating heart and the heartbeat trace move, besides the numbers. "Hold your breath" freezes the breaths counter and starts a
thin timer while the heartbeat count keeps going. Tap again, or wait ninety seconds, and the
counter resumes with a one-line caption for ten seconds.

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

## Contributing

Ideas, bug reports and pull requests are all welcome.

1. Open an issue first for anything bigger than a small fix, so we can agree on the direction.
2. Fork the repository and create a branch from `master`.
3. Run `npm install`, then `npm run dev` to work on it locally.
4. Before opening a pull request, make sure `npm run build` and `npm run lint` both pass.
5. Open the pull request against `master` and describe what changed and why.

A few things keep the app feeling like itself: light theme only, motion is limited to the
breath orb, the beating heart and the heartbeat trace, the app never lectures, and nothing leaves the browser.
New counters need a credible source for their rate.

Every push to `master` deploys to the live demo.

## Licence

[MIT](LICENSE). Use it, change it, share it.
