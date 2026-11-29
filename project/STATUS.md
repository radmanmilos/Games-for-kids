# Project status

Updated: 2026-11-29
Repository: `radmanmilos/Games-for-kids`
Branch: `main`
Verified base before portrait-composition follow-up: `a9111a329b6651cd23deaadf60101ccf026d1ae1`.

## Release/version

- Deployed baseline: `3.0.28`.
- Cat Forest full-overhaul candidate: `4.0.0`.
- Do not release until generated artifacts, offline inventory, smoke, release/accessibility, visual review and owner device/playtest gates are complete.

## Cat Forest — task 467

**Status: IN PROGRESS**

- Approved scope: village, pond, woodland, workshop, keepsake crafting, reversible fixed-anchor decoration and expanded cat diary.
- Implementation commit `611af17` introduced the expansion, save schema v3, four local scene SVGs, responsive navigation, resource/crafting flow and smoke coverage. Follow-up commits restored renderer boot, fixed mobile food-tray sizing, and removed a prohibited generic-wrapper ARIA attribute.
- **Verified CI:** run `46254339539` completed successfully: Fast gate, 39 diff-selected smoke legs (including Cat Forest), release QA, Cat Forest visual review and Pages deployment all passed.
- **Verified screenshots:** visual workflow captured seven states across phone portrait/landscape and tablet portrait/landscape. Screenshot artifacts are committed at `a9111a3`.
- Manual screenshot inspection found that landscape backgrounds crop poorly on portrait devices and woodland/workshop scenes remain sparse. Four dedicated portrait SVG candidates are now added; the engine switches compositions on orientation/resize, and smoke coverage checks all four scenes and image loads across five viewport sizes. This follow-up is awaiting CI and fresh screenshot review.
- Portrait scene artwork is a candidate, not approved final art. Keep the screenshot baseline gate unchanged until owner review.
- Save schema v3 migrates live v2 saves; v1 is discarded as explicitly approved in the 2026-11-26 decision.
- Remaining owner-run gates: real Android device performance, audio/readability, reduced-motion behavior, child playtesting, and final visual-art approval.

## Other project work

- Little Explorer: Q-plan implementation is reported complete through Q-23. Remaining owner-run tablet performance/visual/audio/readability checks, flashing/leak/acne checks, child playtesting, QG6 four-viewport review and release sign-off remain.
- Follow `AGENTS.md` and `project/PROCESS.md` for task lifecycle, generated docs, screenshot refresh and verification.

## Process note

The earlier Cat Forest resource-persistence repair was pushed separately before the larger refactor was ready. No history rewrite is planned; subsequent work continues from the current `main` head. The user explicitly authorized implementation and pushes to `main`.
