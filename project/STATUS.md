# Project status

Updated: 2026-12-22
Repository: radmanmilos/Games-for-kids
Main commit at this status refresh: `09239a0be7efbcccb5a6bde579730463f7331528`

## CI state

- Latest verified `main` tip: `09239a0be7efbcccb5a6bde579730463f7331528`.
- CI run 51058344275 on that tip — **success**; Push on main / CodeQL run 51058344984 — **success**.
- Task 467 follow-up is resolved: `0591e04` failed only `cat_forest_smoke.js` (short-landscape 844x390 hit-test, run 46404976421); `179eaac` fixed it and passed CI run 46416561641. Later `788505f` passed run 46877413776.

## Verification evidence

- `node tools/check_fast.js`: 10/10 stages green.
- `node tools/run_all.js runtime_error_smoke.js`: 35 pass / 0 fail (29 pages scanned).
- `node tools/short_landscape_audit.js`: 0 FAIL across 29 surfaces, 15 WARN (report regenerated).
- `node tools/axe_check.js`: 0 violations across the hub, all 28 registry pages and the parent page.
- `node tools/archive_tasks.js`: moved #489 and #491; next task number is 492. `node tools/check_docs.js`: OK (5 budgets, 54 docs).
- Task 492 (Little Explorer review screenshots): 44 in-game captures (11 worlds × 4 viewports) in `resources/General_reviews/Screenshot_Review/explorer__<viewport>__<WORLD>.png`; review done for all 11 worlds in phone-landscape plus portrait/tablet samples; no browser runtime errors. Task 415 closed; task 437 partly advanced (goals/enemies, desktop viewports and contact sheets still open).
- Task 490 (Башта боја): merged in PR #38 as app version 4.0.13. CI run 50755628761 passed Fast, Water Sort smokes, four-viewport visual review, screenshot writeback and Release QA. Extended Chromium/WebKit matrix skipped by workflow configuration.
- Task 491: short-landscape audit now ignores non-interactive decorative fixed layers, so the `water_sort` garden backdrop no longer counts as chrome overlap. No `game/` change.
- Little Adventure owner acceptance (2026-12-22): owner confirmed the game has been tested and is done. Tasks 453 and 478–483 are closed and archived. Automated evidence remains in the Little Adventure progress ledgers; the owner did not specify test device, participants or session details. The extended Chromium/WebKit matrix remains a recorded skip, not a pass.

## Remaining owner checks

- Little Adventure owner acceptance is complete (tasks 453 and 478–483 closed on 2026-12-22). Physical Android-tablet testing and real-child playtesting remain owner-run checks for tasks 490, 489, 488 and 467; do not infer those checks from Little Adventure's acceptance.
- Open warnings from the short-landscape audit need human decisions (hub header 84px, v-scroll or missing header text on several stage-led pages). They are WARN, not FAIL.

## Open tasks

- Task 493: Cat Forest cozy-life expansion is in progress on `feature/cat-forest-cozy-life`, branched from main tip `09239a0be7efbcccb5a6bde579730463f7331528`. Scope and implementation candidate are recorded in the Cat Forest progress ledger; target app version is 4.0.14 (PWA manifest/README updated); PR CI and screenshot review have not yet been run.
- Other open work: art regeneration tasks 444–452, Little Explorer review tasks 435–437, and remaining game-specific owner checks recorded in ACTIVE.md.

See `project/tasks/ACTIVE.md`.
