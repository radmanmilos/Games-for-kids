# За родитеље (Parent area)

**Registry id:** parent
**Route:** `game-parent`
**Page:** `game/pages/parent.html`
**Smoke:** `tools/parent_smoke.js` (also covered by `tools/offline_smoke.mjs`)

## Purpose

- An adult surface, not a child game. It shows app status, version, offline-copy readiness, a simple local activity summary and the maintenance actions.
- No score, streak, comparison or dense table: the summary lists what was used/practiced, with names behind a disclosure.

## Parent gate

- A multiplication question guards the area before any action is reachable. The question appears in a panel; the action controls are removed from the DOM flow (`hidden`) until the gate is answered.
- A wrong answer just re-asks; there is no penalty, timeout or attempt limit. This is a speed bump for a small child, not a lock.

## Actions shown

- **Преузми за офлајн рад** — primes the service-worker cache from `sw-cache-list.json`; a progress bar shows cache build progress.
- **Провери ажурирања** — compares the online manifest with the cached manifest and reports changed files.
- **Обриши локални напредак** — clears locally stored child progress (including game saves such as Cat Forest and Racing 3D).
- **Тест звука** — plays a short test sound.

## Status rows

- Веза (online/offline), Верзија (from `manifest.json`) and Офлајн копија readiness.
- Technical details live behind a disclosure so the page stays calm and readable.

## Accessibility and layout

- The page scrolls vertically inside `#app` when the card is taller than a short phone or landscape viewport; the back button stays pinned top-left.
- Labels and values are readable (≥13 px). All text is Serbian Cyrillic.

## Verification

- `node tools/run_all.js parent_smoke.js`
- `node tools/offline_smoke.mjs` (the offline E2E unlocks the gate at both parent visits)
- `node tools/check_fast.js`
- Deterministic review state: `INIT`.

## All-games polish (task 496, 2026-12-24)
- Adult surface keeps the calm single card and adds the hub-matched soft background gradient plus a small palette divider under the title. No action, gate or status logic changed.
