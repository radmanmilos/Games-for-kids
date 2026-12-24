# Више или мање (Compare)

**Registry id:** compare
**Route:** `game-compare`
**Page:** `game/pages/compare.html`
**Engine:** `game/games/compare.js`
**Smoke:** `tools/compare_smoke.js`

## Gameplay

- Two visual groups are shown. The child taps the group with **more** (rounds 0–2), then the group with **fewer** (rounds 3–5), then answers **Да ли је исто?** with Да / Не.
- Objects are animal and fruit illustrations (via `Art`). There are no written equations and no score or timer.
- Rounds keep repeating in the same order after round 5. Counts grow gently over time.
- A wrong answer is gentle: shake, soft miss sound, and after two misses the correct answer gets a hint highlight.
- Correct answers go to the next round after a short pause and celebrate every few rounds.

## Controls and accessibility

- Each group is a large native `<button>` (`#cmp-group-a`, `#cmp-group-b`) with a Serbian aria-label.
- The prompt and feedback are Serbian Cyrillic; the prompt is spoken with the shared Serbian speech helper.
- Keyboard focus is cleared when a round is rebuilt, so a focus ring never points at a stale group.

## Educational goals

- Comparing quantities (more, fewer, equal)
- One-to-one counting and visual estimation
- No reading required for the main task

## Verification

- `node tools/run_all.js compare_smoke.js`
- `node tools/check_fast.js`
- Deterministic review states: `INIT`, `PLAY` in `tools/visual-states.json`.

## All-games polish (task 496, 2026-12-24)
- Tablet/desktop composition enlarged (300px group cards, 72px items, 240×96 answers) so the two groups fill the stage instead of floating small in the centre; phone layout and the 2-miss hint flow are unchanged.
- Page uses the shared cozy garden backdrop (`body.playroom`).
