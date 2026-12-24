# Писање (Tracing)

**Registry id:** tracing
**Route:** `game-tracing`
**Page:** `game/pages/tracing.html`
**Engine:** `game/games/tracing.js`
**Smoke:** `tools/tracing_smoke.js`

## Gameplay

- The child traces a large dashed guide on a canvas with a finger or mouse. Four activities are selected at the top: **Претходно** (pre-writing lines: horizontal, vertical, circle, arc, zigzag, wave, square, triangle), **Слова** (all 30 Serbian Cyrillic letters), **Бројеви** (0–10) and **Облици** (circle, square, triangle, star).
- A reference card shows the target. The child draws over the dashed guide and taps **Готово!**.
- The result is compared on a small normalised grid: the drawing passes when it covers enough of the guide and most ink stays near the guide line. This accepts child-like wobble but rejects scribbles or filled blobs.
- Feedback is gentle and encouraging. There is no score, timer or fail state; the child can clear/retry and move to the next item.

## Controls and accessibility

- The canvas maps pointer coordinates through its bounding rectangle, so it works at any screen size and with the browser zoom.
- Letter and number references come from `SERBIAN.alphabet` and `SERBIAN.numbers`, and shape names from `SERBIAN.shapes`.
- Activity buttons, reference card and feedback are Serbian Cyrillic; spoken instructions and praise use the shared Serbian speech helper.
- The canvas has `touch-action: none` so drawing does not scroll the page on a tablet.

## Educational goals

- Pre-writing strokes and letter/number formation
- Fine motor control and hand-eye coordination
- Shape recognition

## Verification

- `node tools/run_all.js tracing_smoke.js`
- `node tools/check_fast.js`
- Deterministic review state: `INIT`.

## All-games polish (task 496, 2026-12-24)
- Page uses the shared cozy garden backdrop (`body.playroom`). No gameplay change.
