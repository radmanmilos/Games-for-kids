# Башта боја

**Registry id:** water_sort  
**Route:** game-water-sort  
**Page:** game/pages/water_sort.html  
**Status:** Follow-up vessel, pouring and living-garden pass merged to `main` in PR #38 (release 4.0.13). Automated Fast, Water Sort smoke, four-viewport visual review, screenshot writeback and Release QA passed in CI run 50755628761. Physical Android-tablet and real-child playtests remain owner-run checks.

## Player contract

A child-friendly liquid-sorting puzzle set inside a changing magical glasshouse. Tap a source vase, then a destination. A pour is legal only into an empty vase or onto the same top colour, with available capacity. The contiguous top-colour group moves up to the remaining capacity. The board is complete when every non-empty vase is full and monochrome.

- 16 deterministic stages in four themed chapters: Јутарња ливада, Стакленик лептира, Месечев рибњак and Врт звезданог цвећа.
- Four units per colour; 3, 4, 5 and 6 colours across the four chapter bands.
- The final stage of each chapter introduces a cat-shaped goal vase that accepts only its marked colour.
- A free hint highlights a legal source and destination; it does not consume currency or progress.
- Undo, restart and sequential next-stage controls.
- Invalid moves are gentle and never remove progress.
- Local-only stage progress under the waterSortSave key; a completed stage resumes at the next stage after reload. Storage failures fall back to in-memory play.
- No timer, lives, score, ads, purchases, tracking, analytics, account or network service.

## Accessibility and visual contract

- Four distinct atmospheric garden palettes with one continuous illustrated garden backdrop per level; no individual panel/background behind each bottle.
- Smaller glass vessels use brighter double-edge contrast, optical highlights, rim reflections, liquid menisci and soft depth. Gentle per-vessel offsets and rotations create a playful, non-grid rhythm while preserving a clear tap layout.
- Legal pours lift and tilt the source vessel, animate a curved coloured stream and make the receiving vessel react.
- The colour-locked finale vessel uses a cat-shaped silhouette and cat badge so its special role reads as a playful character object.
- Flower-goal vases display a colour-coded blossom badge and explain their colour rule in Serbian accessible labels and feedback.
- Completed vases bloom into flower crowns. A firefly pollinator glides from the newly completed vase toward a legal next destination, giving a gentle visual nudge without auto-playing or changing puzzle rules; the flourish respects reduced-motion settings. Chapter finales receive a more prominent but restrained garden celebration.
- Each liquid colour has a distinct repeating pattern/mark; colour is never the only cue.
- Vases remain native buttons with Serbian accessible labels and pressed state. Tap is primary; no drag is required.
- Free hints are available without penalty. Feedback, prompts and labels are Serbian Cyrillic.
- Reduced-motion preferences disable decorative motion while preserving the rules and clear feedback.
- Responsive layouts target phone portrait/landscape and tablet portrait/landscape.

## Runtime architecture

- game/games/water_sort-logic.js owns capacity, legal pours, cat-goal rules, solved-state detection and seeded stage generation.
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

The screenshot battery covers the hub tile and INIT / PLAY / POUR / BLOOM / MEADOW / BUTTERFLY / MOONPOND / STARFLOWER / LEVEL_16 / WIN / GOAL_WIN states at 390×844, 844×390, 820×1180 and 1180×820. POUR preserves the source lift and curved stream; BLOOM preserves the completed-vase flower crown and firefly pollinator flight. The playful composition, glass contrast, cat goal vessel and initial pour motion were reviewed in PR #37; the distinct silhouettes, strengthened pour choreography and firefly/BLOOM mechanic were captured in the four-viewport screenshot run for PR #38 (CI run 50755628761). Automated screenshots are evidence, not owner visual approval. Owner-run Android-tablet and real-child playtests remain required.


## Follow-up visual quality pass — merged in PR #38

The owner reported that the earlier visual pass did not make the shaped vessels or pour choreography sufficiently visible in play. This pass gives every stage a varied set of distinct flower, amphora, bulb, crystal and lantern silhouettes, preserves the cat-shaped colour-locked finale vessel, and strengthens the source lift/tilt, curved liquid stream, moving highlight and receiver response. A new firefly pollinator blooms completed colour vases and glides toward a legal next destination as a non-blocking visual nudge. Browser smoke and four-viewport screenshot evidence passed in CI run 50755628761; screenshot writeback also passed. The extended Chromium/WebKit matrix was skipped by workflow configuration. Physical Android-tablet testing and real-child playtesting remain outstanding.
