# Project status

Updated: 2026-12-24
Repository: radmanmilos/Games-for-kids

## Little Explorer WebP scenes, DPR canvas, art and docs — release 4.0.18

- Branch `feature/explorer-webp-dpr-art-docs` (task 495). App version bumped 4.0.17 → 4.0.18 in `game/manifest.json`, `docs/manifest.json` and the README badge.
- WebP scenes: 11 Explorer scene PNGs replaced with WebP q85 (12,836,329 B → 410,902 B). `loadWorld()` and `animal_puzzle.js` load `.webp`.
- HiDPI canvas: backing store = CSS size × `devicePixelRatio` (max 2), logical `viewW`/`viewH` globals, pre-scaled 2D context. Sprites are no longer upscaled on 2× tablets.
- Art verification (tasks 435, 444–452 closed): full `ART_REGISTRY` rollout confirmed; rejected `pipe-04` deleted, autumn uses `pipe-02`; 5 enemy sprites over 60 KB re-encoded (all <60 KB).
- Short-landscape audit at 844×390: fixed header budget on hub, animal_counting, compare, sorting and maze; 10 stage-led wordless screens accepted by design. Result: 0 FAIL, 0 WARN across 30 surfaces.
- Extended CI matrix now runs on same-repository pull requests, selects changed pages from the diff and covers the full inventory for shared/game changes or manual/weekly runs.
- Added the 11 missing game guides and refreshed GAME_MATRIX.md, ASSET_BUDGET.md and little-explorer.md.
- Offline manifests regenerated (590 cache entries / 589 hashed entries); docs mirror synced (591 files) and byte-identical.

### Checks run

- `node tools/kitty_smoke.js`: 57 pass, 0 fail (includes DPR=2 test and art mapping test).
- `node tools/run_all.js puzzle_smoke.js --concurrency 1`: 25 pass, 0 fail.
- `node tools/play_matrix.mjs --page /pages/explorer.html`: 10 pass, 0 fail, 0 skipped (Chromium + WebKit, 5 viewports).
- `node tools/short_landscape_audit.js`: 0 FAIL, 0 WARN.
- `node tools/validate_workflow.js`: 37/37.
- `node tools/check_fast.js`: see PR CI (`fast` job); PR CI must be green before merge.

### Remaining owner checks

- Physical Android-tablet measurement and touch testing for Explorer and other games (task 398, 473).
- Human visual review of screenshots; Explorer goal/enemy states and contact sheets remain open in task 437.
- Real-child playtesting (tasks 392, 396, 467).

## Other verified project state

- Cat Forest quality rebuild (task 494) is on main as release 4.0.17 (`a6fba538`, refreshed review battery `9ab6522b`); owner device/child acceptance remains open.
- Task 490 (Башта боја): merged in PR #38 as app version 4.0.13.
- Task 488 (Башта боја expansion): merged in PR #36 as release 4.0.11.
- Little Adventure owner acceptance was confirmed on 2026-12-22; tasks 453 and 478–483 are closed.

See `project/tasks/ACTIVE.md`.
