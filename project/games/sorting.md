# Разврставање (Sorting)

**Registry id:** sorting
**Route:** `game-sorting`
**Page:** `game/pages/sorting.html`
**Engine:** `game/games/sorting.js`
**Smoke:** `tools/sorting_smoke.js`

## Gameplay

- The child sorts objects into two large baskets. Two categories alternate: colours (red / blue) and kinds (animals / food).
- Drag an object to a basket, or tap the object and then tap a basket. Both gestures work on touch and mouse.
- A wrong drop never punishes: the object softly returns to the tray, the basket shakes gently, and after two misses the correct basket is highlighted as a hint.
- The round completes when every object is placed. A small celebration appears every second completed round. Rounds repeat by cycling the category list; there is no score, timer or fail state.

## Data and extension

- Categories live in the `CATEGORIES` table (`bins` + `items`), so adding a category is data-only.
- Every item carries a visual (colour swatch or illustrated glyph) plus a Serbian `name` for the accessible label.

## Controls and accessibility

- Baskets are native buttons with Serbian aria-labels and visible text labels.
- Draggable objects use pointer/touch events with `touch-action: none` (drag) while the tap path stays available for accessibility.
- Prompt and feedback text are Serbian Cyrillic and Serbian speech.

## Educational goals

- Classification by colour and by kind
- Fine motor skills (drag) and choice (tap)
- Vocabulary building

## Verification

- `node tools/run_all.js sorting_smoke.js`
- `node tools/check_fast.js`
- Deterministic review states: `INIT`, `PLAY`.

## All-games polish (task 496, 2026-12-24)
- Page uses the shared cozy garden backdrop (`body.playroom`). No gameplay change.
