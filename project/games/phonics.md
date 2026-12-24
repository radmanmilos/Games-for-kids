# Слова и звуци (Phonics)

**Registry id:** phonics
**Route:** `game-phonics`
**Page:** `game/pages/phonics.html`
**Engine:** `game/games/phonics.js`
**Smoke:** `tools/phonics_smoke.js`

## Gameplay

- Each round shows one large Serbian Cyrillic letter and two illustrated object choices. The child picks the object whose word starts with that letter.
- The letter's sound plays automatically when the round starts. A small speaker button repeats it at any time.
- The letter pool and example words are derived from `window.SERBIAN.alphabet` (the same source as Classroom and Tracing), so every correct word starts with its own letter. The distractor is always an object for a different letter.
- A wrong choice is gentle (soft miss, shake); after two misses the correct item is highlighted. Every three correct answers in a row gets a small celebration.
- Rounds cycle through the full alphabet; no score, timer or fail state.

## Controls and accessibility

- Letter and choices are large native buttons/tiles. The letter card and speaker also act as repeat controls.
- Every object keeps its Serbian name as an aria-label. Letters, prompts and feedback are Serbian Cyrillic; speech uses the recorded Serbian letter sounds from the shared speech helper.
- The letter pulses while its sound plays so the sound cue is also visible.

## Educational goals

- Letter–sound correspondence (Serbian Cyrillic)
- Initial-sound recognition and vocabulary
- No reading required beyond the single letter

## Verification

- `node tools/run_all.js phonics_smoke.js`
- `node tools/check_fast.js`
- Deterministic review states: `INIT`, `PLAY`.

## All-games polish (task 496, 2026-12-24)
- Page uses the shared cozy garden backdrop (`body.playroom`). No gameplay change.
