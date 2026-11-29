# Project status

Updated: 2026-11-29
Repository: `radmanmilos/Games-for-kids`
Branch: `main`
Verified current implementation base: `aaf9bcb15a32ba04876c8d5be482db3a84047ee3`.

## Release/version

- Deployed baseline: `3.0.28`.
- Cat Forest full-overhaul candidate: `4.0.0` (A-version bump per the approved full-overhaul rule).
- Candidate is not a release until generated-artifact, offline, smoke, release, accessibility and screenshot gates pass.

## Cat Forest — task 467

**Status: IN PROGRESS**

- User-approved scope: village, pond, woodland, workshop, keepsake crafting, reversible fixed-anchor decoration and expanded cat diary.
- Main implementation commit `611af17` adds four local scene illustrations, responsive scene navigation, compact baskets, keepsake recipes, crafted storage, save migration v3, smoke coverage, deterministic visual states and the CI screenshot-review job.
- Cat-render boot helpers were restored in `376ad25`; viewport setup/touch sizing and test snapshot were corrected in `231a2a7`.
- The 320×568 food-tray overflow caused by shared 64px button minimums is fixed by a page-scoped 48px touch target. **Verified:** Cat Forest browser smoke 231/231, including all five food buttons inside and hit-testable.
- **Verified:** service-worker update smoke passed. Offline E2E passed 155/155, including Cat Forest boot and primary interaction offline.
- **Latest release QA:** axe found one serious `aria-prohibited-attr` on generic `#cf-placement-anchors` because it had an `aria-label` without a semantic role. The page removes the wrapper label; each child button keeps its own accessible name. The follow-up release/a11y rerun passed.
- The visual screenshot job was skipped despite a Cat Forest page change because it relied on `github.event.head_commit.modified`. The workflow now gates on the diff-derived setup matrix containing `cat_forest_smoke.js`, and `tools/validate_workflow.js` asserts that contract. Full CI matrix and screenshot refresh rerun pending.
- Save schema v3 is required because the live pre-overhaul source already used v2. Existing v2 data migrates; v1 is discarded as explicitly approved.
- Real-device performance, audio/readability, reduced-motion, and child playtesting remain owner-run gates and cannot be marked complete by CI alone.

## Other project work

- Little Explorer: Q-plan implementation is reported complete through Q-23. Remaining owner-run work is tablet performance/visual/audio/readability checks, flashing/leak/acne checks, real-child playtesting, QG6 four-viewport package review and release sign-off. Do not mark these owner-run gates complete without evidence.
- Continue to use `project/PROCESS.md` and `AGENTS.md` for task lifecycle, generated docs, screenshot refresh and verification.

## Known process note

The earlier Cat Forest resource-persistence repair was pushed separately before the larger refactor was ready. The full refactor is built from the then-current main head; no history rewrite is planned. The user explicitly authorized work on main. The visual-review workflow may commit only refreshed review artifacts after the automated gates pass.
