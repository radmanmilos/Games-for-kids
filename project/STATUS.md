# Project status

Updated: 2026-11-30
Repository: `radmanmilos/Games-for-kids`
Branch: `main`
Release: version `4.0.2` (Little Adventure LV-00 candidate; verify CI before calling it released).

## Release/version

- Deployed baseline: `3.0.28`; Cat Forest full-overhaul candidate: `4.0.0`.
- `4.0.1` is a minor fix release (project versioning: `A.B.C`, where `C` = minor bump), covering the Cat Forest short-landscape feeding fix, guard/offline-hash corrections and sync audit.
- `game/offline-manifest.json` (577 entries) and `game/sw-cache-list.json` (578 entries) regenerated; `docs/` mirrors `game/` (579 files). Service-worker cache version is `petrin-v4.0.1`.

## Cat Forest — tasks 467 / 468 / 469

**Status: 468 and 469 DONE; 467 IN PROGRESS (owner gates only).**

- Seven upstream commits on `main` fixed the short-landscape tray (compact top row at `max-height:440px` landscape), corrected the offline digest, added the bowl/tray non-overlap assertion and aligned the `games_map_negtest.js` stub with the real Cat Forest scene-SVG mapping.
- Task 469 reconciled the competing local work per user decision: kept upstream fixes and retained only unique work — manifest `4.0.1`, bounded hero-sprite/classroom readiness waits in two smokes, regenerated offline inventories, a recaptured Cat Forest screenshot battery on the shipped layout, and docs updates.
- The last upstream commit still failed CI because `#cf-world-nav` intercepted bowl-centre taps. Added a short-landscape rule making the nav container pointer-transparent while its buttons stay interactive.
- Validation (durable log: `tools/.cache/task469-validation.md`): `node tools/check_fast.js` 10/10 green; `cat_forest_smoke.js` 292/0; full `check_release.js --concurrency 1 --resume` green. Owner visual/device/child gates remain open.
- Save schema v3 migrates live v2 saves; v1 is discarded as explicitly approved in the 2026-11-26 decision.

## Little Adventure — Level 1 expansion

- LV-00 progression geometry and BFS completion harness are on `main`; CI runs `46455996330` (Fast, logic smoke, Release QA, Deploy Pages) and `46455996528` (CodeQL) passed on commit `55ecf40`. The task remains open pending explicit negative tests for bush/wall bypasses.
- Task 471: substantial Q-08 environment art pass in progress — seeded zone-aware vegetation, layered tree silhouettes, flower drifts, fern/mushroom/log dressing, shrine runes and stepping-stone path framing, with Node scatter-planner checks. CI 46459557739 found six path stones inside exclusions and literal `\\n` in the grass shader; both are fixed in `game/games/little_adventure-world.js`. Local validation (durable log `tools/.cache/task471-validation.md`): little_adventure_smoke 49/0, quality 61/0, check_fast 10/10, four review screenshots refreshed. QG2 visual review is still required; no visual approval is claimed.

## Other project work

- Little Explorer: Q-plan implementation reported complete through Q-23. Remaining owner-run tablet performance/visual/audio/readability checks, flashing/leak/acne checks, child playtesting, QG6 four-viewport package review and release sign-off remain.
- Follow `AGENTS.md` and `project/PROCESS.md` for task lifecycle, generated docs, screenshot refresh and release checks.

## Process note

CI was red at session start (run `46394041592`) and upstream pushed seven Cat Forest commits in two waves while our work was uncommitted; their later runs were also red on the bowl hit-test. All modified files were backed up to `%TEMP%` before each reconciliation; the branch pointer was moved with `git reset --mixed origin/main` (working tree untouched) and contested files were replaced from upstream via `git checkout-index -f`. Re-verify GitHub CI after this push before declaring the release published.
