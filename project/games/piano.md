# Клавир (Piano)

**Registry id:** piano
**Route:** `game-piano`
**Page:** `game/pages/piano.html`
**Engine:** `game/games/piano.js`
**Smoke:** `tools/piano_smoke.js`

## Gameplay

- An eight-key piano (C4 to C5) with two modes: free play and **Прати светло** (follow the light).
- Free play: every key plays its note with a short visual highlight.
- Follow the light: a song chip is chosen (Трепери, трепери звездице; Срећан ти рођендан; Џингл белс). The expected key glows softly. Pressing it gives a brief positive highlight and advances; a wrong key never punishes — no error sound, shake or red text — the light simply pulses again on the expected key.
- Song previews play the melody with the keys lighting in time. There is no score, timer or fail state.

## Controls and accessibility

- Keys are large native buttons with Serbian aria-labels and visible note colours.
- Song chips are buttons with the song title and a small icon; Ukrainian/other text is never shown — all child-facing text is Serbian Cyrillic.
- Audio uses the shared audio buses (notes plus music), so the global sound and music toggles work as in other games.
- Reduced-motion preferences suppress decorative animation; the key highlight still shows the expected note.

## Educational goals

- Pitch discrimination and melody memory
- Cause and effect through free play
- Pattern following without time pressure

## Verification

- `node tools/run_all.js piano_smoke.js`
- `node tools/check_fast.js`
- Deterministic review states: `INIT`, `PLAY`.

## All-games polish (task 496, 2026-12-24)
- Page uses the shared cozy garden backdrop (`body.playroom`). No gameplay change.
