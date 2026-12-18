# Башта боја

**Registry id:** water_sort  
**Route:** game-water-sort  
**Page:** game/pages/water_sort.html  
**Status:** Implemented on feature/water-sort-garden; full repository/browser/visual acceptance is still pending.

## Player contract

A calm Serbian-Cyrillic liquid-sorting puzzle set in a little glasshouse. The child taps a source vase and then a destination. A pour is legal only into an empty vase or onto the same top colour, with available capacity. The entire contiguous top group moves up to the remaining capacity. The board is complete when every non-empty vase is full and monochrome.

- 12 deterministic stages; 3, 4, 5, then 6 colours.
- Four units per colour and two empty vases in every starting board.
- Undo, restart and sequential next-stage controls.
- Invalid moves are gentle and never remove progress.
- Local-only stage progress under the waterSortSave key; a completed stage resumes at the next stage after reload. Storage failures fall back to in-memory play.
- No timer, lives, score, ads, purchases, tracking, analytics, account or network service.

## Accessibility and visual contract

- Glass vases use curved silhouettes, layered optical highlights, rim reflections and soft depth; occasional levels introduce a flower-shaped vase silhouette.
- Legal pours animate the source tilt, a coloured stream and a soft receiving-vase response; completed boards bloom with a restrained sparkle celebration.
- Invalid destinations use a brief, gentle wobble/shake cue without removing progress.
- Reduced-motion preferences disable decorative motion while preserving the same rules and feedback.


- Each colour has both a distinct fill and a stable pattern/mark; colour is not the only cue.
- Vases are native buttons with Serbian accessible labels and pressed state.
- Tap interaction is the primary input; no drag is required.
- Respect reduced-motion preference.
- Responsive vase grid and controls are designed for phone portrait/landscape and tablet portrait/landscape.
- Feedback, prompts and labels are Serbian Cyrillic.

## Runtime architecture

- game/games/water_sort-logic.js owns capacity, legal pours, top-group transfer, solved-state detection and seeded stage generation.
- Every generated stage carries a deterministic legal solution sequence. The logic smoke replays it to verify solvability.
- game/games/water_sort.js owns DOM rendering, tap selection, undo/restart/next, feedback and defensive local persistence.
- game/pages/water_sort.html is standalone and loads only local shared/runtime scripts.
- game/data/app-registry.js and game/index.html register the route and Games hub tile.

## Verification

The visual effects are presentation-only: they do not delay or alter the synchronous puzzle state, legal-move rules, deterministic stage generation or local save format.

## Verification

Run:
- node tools/water_sort_logic_smoke.js
- node tools/run_all.js --game water_sort
- node tools/check_fast.js
- node tools/check_release.js (before release readiness)

Visual capture states are INIT, PLAY and WIN in tools/visual-states.json. Required screenshot review covers the Games hub tile (including its scrolled-into-view state) plus INIT, PLAY, LEVEL_12 and WIN on the game page across four viewports: 390×844, 844×390, 820×1180 and 1180×820. Human Android-tablet and real-child playtests remain owner-run acceptance gates; automated checks cannot replace them.

## Known verification limits

The pure logic smoke has been run in an isolated Node environment against the committed logic source (92 passed, 0 failed). A separate stub-DOM state/persistence harness passed 7 checks; Node syntax checks passed for the game logic, game UI and browser smoke source. The repository Fast gate passed on an earlier PR head; a later browser-smoke correction is awaiting a fresh full CI run. The first browser run passed 26 of 27 checks; the sole failure was a false-positive same-origin URL assertion, now corrected. Release QA, screenshot capture/visual review and human playtests remain pending.
