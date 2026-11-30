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

- Task 470: LV-00 progression geometry is on `main`: physical/rendered gate-line walls, wider 10u gates, dynamic bush collision, a 0.8u chest solid with 1.7u interaction range, and a Node level smoke. CI `46433520982` verified Fast, browser, Level 1 (7/7), quality and service-worker smokes green; the sole initial failure was the heuristic bot chasing through a closed G1 wall. BFS commit `eeba3e6` passed Fast and config immutability but failed logic smoke because roaming grumpies were not modelled. Commit `895b00c` added them as dynamic blockers, but CI `46449201371` showed same-zone ordinary enemies actively intercepting the hero, so all three seeds still stalled near A-bush. CI 46450051659 timed out at 300 s after L74: with the BFS start cell already inside target range (bush 1.94u, lighthouse 3.05u) but the hero outside it, the path had no waypoint and the bot stopped issuing movement. Fix: when waypoints are exhausted outside target range, steer straight at the target. Local validation (durable log `tools/.cache/task470-validation.md`): check_fast 10/10, logic smoke 126/0 (seeds complete at 88.7/167.8/94.3 sim-s), level smoke 7/0. Commit `55ecf40` pushed; CI `46455996330` (Fast, logic smoke, Release QA, Deploy Pages) and CodeQL `46455996528` are green. LV-00 remains IN PROGRESS pending negative tests. Screenshot repair, visual review gates, later level content and tablet/child playtesting remain open.

## Other project work

- Little Explorer: Q-plan implementation reported complete through Q-23. Remaining owner-run tablet performance/visual/audio/readability checks, flashing/leak/acne checks, child playtesting, QG6 four-viewport package review and release sign-off remain.
- Follow `AGENTS.md` and `project/PROCESS.md` for task lifecycle, generated docs, screenshot refresh and release checks.

## Process note

CI was red at session start (run `46394041592`) and upstream pushed seven Cat Forest commits in two waves while our work was uncommitted; their later runs were also red on the bowl hit-test. All modified files were backed up to `%TEMP%` before each reconciliation; the branch pointer was moved with `git reset --mixed origin/main` (working tree untouched) and contested files were replaced from upstream via `git checkout-index -f`. Re-verify GitHub CI after this push before declaring the release published.
