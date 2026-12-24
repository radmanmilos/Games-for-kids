# Ритам (Rhythm)

**Registry id:** rhythm
**Route:** `game-rhythm`
**Page:** `game/pages/rhythm.html`
**Engine:** `game/games/rhythm.js`
**Smoke:** `tools/rhythm_smoke.js`

## Gameplay

- A four-pad drum set with deep-to-high tones: Велики бубањ, Средњи бубањ, Мали добош, Високи бубањ.
- **Понови мелодију** (echo mode): the app plays a short melody of pads and the child repeats it. Each success adds one pad to the melody, up to 6 pads. Background music is paused and the app's ambient sounds are silenced so the melody is easy to hear. A wrong pad gently replays the melody so the child can try again.
- **Слободно свирање** (free mode): every pad just plays its sound.
- Controls: a repeat button replays the melody; mode buttons switch between echo and free play. No clock, score, or retry limit.

## Controls and accessibility

- Four large native pad buttons with Serbian aria-labels. Pads show a hit/miss pulse.
- The prompt line is Serbian Cyrillic and the phase is exposed via `data-phase` for visual styling.
- Melody pads never repeat the same pad twice in a row, which keeps the pattern clear for a small child.

## Educational goals

- Listening memory and rhythm reproduction
- Auditory discrimination (pitch and timbre)
- Cause and effect through free play

## Verification

- `node tools/run_all.js rhythm_smoke.js`
- `node tools/check_fast.js`
- Deterministic review states: `INIT`, `PLAY`.

## All-games polish (task 496, 2026-12-24)
- Page uses the shared cozy garden backdrop (`body.playroom`). No gameplay change.
