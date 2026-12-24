# Редослед (Sequencing)

**Registry id:** sequencing
**Route:** `game-sequencing`
**Page:** `game/pages/sequencing.html`
**Engine:** `game/games/sequencing.js`
**Smoke:** `tools/sequencing_smoke.js`

## Gameplay

- Every round has three illustrated cards and three numbered slots. The child puts the cards in the correct order (for example: seed → plant → flower).
- Drag a card to a slot, or use the tap path. A correct card snaps into the next slot; a wrong one softly returns to the tray with a gentle sound. After two misses a gentle hint helps.
- The eight built-in sequences are: plant, fruit, birds, washing, sunflower, tree, butterfly and vegetable. Each round completes with "Браво!" and cycles to the next sequence.
- There is no score, timer or fail state.

## Data and limits

- Sequences live in the `SEQ` table in the engine. Every sequence must keep exactly three steps, because the layout is sized for three and longer chains can clip on small viewports.
- Card labels are used only as aria-labels; the game speaks the fixed prompt "Постави у редослед" plus shared praise/retry lines, so new sequences need no new speech assets.

## Controls and accessibility

- Cards are native buttons with Serbian aria-labels; slots show large numerals 1–3.
- All visible text is Serbian Cyrillic. Pointer drag and tap are both supported.

## Educational goals

- Logical ordering and time sequence
- Early science and everyday-life understanding
- Fine motor skills

## Verification

- `node tools/run_all.js sequencing_smoke.js`
- `node tools/check_fast.js`
- Deterministic review states: `INIT` (the game starts directly in its first round).

## All-games polish (task 496, 2026-12-24)
- Page uses the shared cozy garden backdrop (`body.playroom`). No gameplay change.
