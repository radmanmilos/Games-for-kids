# Простор (Spatial concepts)

**Registry id:** spatial
**Route:** `game-spatial`
**Page:** `game/pages/spatial.html`
**Engine:** `game/games/spatial.js`
**Smoke:** `tools/spatial_smoke.js`

## Gameplay

- Each round shows a small illustrated scene and asks where an object is (for example "Где је лопта?"). The child taps one of two large word buttons (for example Горе / Доле).
- Five concept pairs cycle: Горе/Доле, Унутра/Ван, Лево/Десно, Близу/Далеко, Испред/Иза.
- Each concept has three scenes. The first pass uses the original scenes; later passes show different objects and prompts, so a session runs 15 rounds before anything repeats.
- Position is shown visually, not only by the words. A wrong answer is gentle; after two misses the correct choice is highlighted.
- No clock, score or retry limit.

## Controls and accessibility

- Both answer choices are large native buttons with Serbian text; the prompt is Serbian Cyrillic and is spoken via the shared Serbian speech helper.
- Scene objects carry aria-hidden decoration so the choices stay the accessible controls.

## Educational goals

- Spatial vocabulary (prepositions and relative position)
- Visual discrimination and observation
- Receptive language in Serbian

## Verification

- `node tools/run_all.js spatial_smoke.js`
- `node tools/check_fast.js`
- Deterministic review states: `INIT`, `PLAY`.

## All-games polish (task 496, 2026-12-24)
- Tablet/desktop scene enlarged (max 540px) with larger answers; the short-landscape (844×390) size cap is unchanged so the feedback still clears the buttons.
- Page uses the shared cozy garden backdrop (`body.playroom`).
