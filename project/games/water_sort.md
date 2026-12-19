# Башта боја

**Registry id:** water_sort  
**Route:** game-water-sort  
**Page:** game/pages/water_sort.html  
**Status:** Enchanted-garden expansion in progress on feature/water-sort-enchanted-gardens; automated validation and screenshot review pending.

## Player contract

A child-friendly liquid-sorting puzzle set inside a changing magical glasshouse. Tap a source vase, then a destination. A pour is legal only into an empty vase or onto the same top colour, with available capacity. The contiguous top-colour group moves up to the remaining capacity. The board is complete when every non-empty vase is full and monochrome.

- 16 deterministic stages in four themed chapters: Јутарња ливада, Стакленик лептира, Месечев рибњак and Врт звезданог цвећа.
- Four units per colour; 3, 4, 5 and 6 colours across the four chapter bands.
- The final stage of each chapter introduces a flower-goal vase that accepts only its marked colour.
- A free hint highlights a legal source and destination; it does not consume currency or progress.
- Undo, restart and sequential next-stage controls.
- Invalid moves are gentle and never remove progress.
- Local-only stage progress under the waterSortSave key; a completed stage resumes at the next stage after reload. Storage failures fall back to in-memory play.
- No timer, lives, score, ads, purchases, tracking, analytics, account or network service.

## Accessibility and visual contract

- Four distinct atmospheric garden palettes with layered hills, glasshouse arches, flowers and soft firefly lights.
- Curved glass vases use optical highlights, rim reflections, liquid menisci and soft depth; flower and bulb silhouettes add variety.
- Legal pours animate a tilted source, a curved coloured stream and a responsive receiving vase.
- Flower-goal vases display a colour-coded blossom badge and explain their colour rule in Serbian accessible labels and feedback.
- Completed vases bloom; chapter finales receive a more prominent but restrained garden celebration.
- Each liquid colour has a distinct repeating pattern/mark; colour is never the only cue.
- Vases remain native buttons with Serbian accessible labels and pressed state. Tap is primary; no drag is required.
- Free hints are available without penalty. Feedback, prompts and labels are Serbian Cyrillic.
- Reduced-motion preferences disable decorative motion while preserving the rules and clear feedback.
- Responsive layouts target phone portrait/landscape and tablet portrait/landscape.

## Runtime architecture

- game/games/water_sort-logic.js owns capacity, legal pours, flower-goal rules, solved-state detection and seeded stage generation.
- Every generated stage carries a deterministic legal solution sequence. The logic smoke replays it under the stage's goal-vase rule to prove solvability.
- game/games/water_sort.js owns DOM rendering, tap selection, hints, undo/restart/next, feedback and defensive local persistence.
- game/pages/water_sort.html contains the local illustrated chapter presentation and loads only local shared/runtime scripts.
- game/data/app-registry.js and game/index.html register the route and Games hub tile.

## Verification

Run:
- node tools/water_sort_logic_smoke.js
- node tools/run_all.js --game water_sort
- node tools/check_fast.js
- node tools/check_release.js (before release readiness)

The screenshot battery covers the hub tile and INIT / PLAY / MEADOW / BUTTERFLY / MOONPOND / STARFLOWER / LEVEL_16 / WIN / GOAL_WIN states at 390×844, 844×390, 820×1180 and 1180×820. Automated screenshots are evidence, not visual approval. Owner-run Android-tablet and real-child playtests remain required after merge.
