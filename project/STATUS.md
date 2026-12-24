# Project status

Updated: 2026-12-24
Repository: radmanmilos/Games-for-kids

## Current work — all-games production polish (task 496, IN PROGRESS)

- Branch `feature/all-games-polish` (pushed). Owner asked for all games to be polished to studio quality in one PR, with Dino raised to Little Explorer level and new art from the existing Cloudflare pipeline.
- **Dino pilot is done** (commit `7a9a7b76`):
  - 10 generated WebP background scenes (`scene-dino-*.webp`, 2048×592, ~2 MB total).
  - 4 new painted terrain caps (`terrain-dino-jungle/volcano/swamp/island`) plus reused approved Explorer caps for other biomes; painted pipes; `enemy-raptor`; `goal-temple`.
  - Shared adventure engine (`adventure.js`) now supports painted ground/pipe/enemy/gate art and capped HiDPI canvas scaling (`devicePixelRatio`, max 2). This also applies to Ocean, Space and Driving.
  - `dino_smoke.js` checks the art files and wiring. Local checks: dino_smoke 51/0, adventure/ocean/space/driving smokes all pass, `check_fast` 10/10. Dino review screenshots refreshed (task 496, 4 viewports).
- **Remaining for task 496:** audit and polish the other games (learning, creative, arcade, Cat Forest, Water Sort, Little Adventure), refresh their screenshots, add art where missing, bump version, run full checks and CI, open one PR and merge.

## Last shipped release — 4.0.18 (task 495, PR #41)

- Merged as `14beae4b`. Explorer scenes are WebP, canvas scales by dpr, `pipe-04` removed, 5 enemies re-encoded, short-landscape audit 0 FAIL / 0 WARN, extended Chromium/WebKit matrix runs on PRs, 11 game guides added.
- Main CI passed: https://github.com/radmanmilos/Games-for-kids/actions/runs/51561829922

## Remaining owner checks

- Physical Android-tablet measurement and touch testing (task 398, 473).
- Human visual review of screenshots; Explorer goal/enemy states and contact sheets (task 437).
- Real-child playtesting (tasks 392, 396, 467).
- Cat Forest quality rebuild (task 494) is on main as 4.0.17; owner device/child acceptance remains open.

See `project/tasks/ACTIVE.md`.
