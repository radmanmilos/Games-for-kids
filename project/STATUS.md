# Project status

Updated: 2026-12-24
Repository: radmanmilos/Games-for-kids

## Current work — all-games production polish (task 496, DONE, release 4.0.19)

- Branch `feature/all-games-polish` holds the complete polish pass, merged to `main` as one PR after green CI.
- **Dino pilot:** 10 generated WebP scenes (`scene-dino-*.webp`, 2048×592), 4 painted terrain caps, pipes, `enemy-raptor`, `goal-temple`, HiDPI canvas scaling in `adventure.js` (shared by Ocean, Space, Driving).
- **Shared learning backdrop:** opt-in `body.playroom` in `components.css` + local `game/assets/ui/learning-garden.svg`, applied to animals, animal_counting, animal_memory, animal_puzzle, classroom, compare, sorting, phonics, sequencing, rhythm, spatial, maze, tracing, piano, coloring, matching_game, shapes.
- **Layout polish:** Animal Counting compact card with bigger tiles; Compare, Spatial and Maze larger tablet/desktop stages (short-landscape caps kept); Parent page hub-matched soft gradient + title divider.
- **Painted scenes:** Space gained 10 generated `scene-space-*.webp` scenes (2048×592 WebP q85); Fastcat reuses the approved `scene-dino-*.webp` panoramas for its nine non-ceiling levels.
- **Gates passed locally:** `check_fast` 10/10; `check_release` green (all 44 smokes, ~2065 checks); `short_landscape_audit` 0 FAIL / 0 WARN; review screenshots refreshed for every changed page (task 496); offline manifests rebuilt and `docs/` synced; version 4.0.19.
- **Not rebuilt (already good or owner-accepted):** Water Sort, Cat Forest, Little Adventure, Racing 3D, Explorer, Driving, Ocean, Dino gameplay, Candy/Matching, Shapes.

## Last shipped release — 4.0.18 (task 495, PR #41)

- Merged as `14beae4b`. Explorer scenes are WebP, canvas scales by dpr, `pipe-04` removed, 5 enemies re-encoded, short-landscape audit 0 FAIL / 0 WARN, extended Chromium/WebKit matrix runs on PRs, 11 game guides added.
- Main CI passed: https://github.com/radmanmilos/Games-for-kids/actions/runs/51561829922

## Remaining owner checks

- Physical Android-tablet measurement and touch testing (task 398, 473).
- Human visual review of screenshots; Explorer goal/enemy states and contact sheets (task 437).
- Real-child playtesting (tasks 392, 396, 467).
- Cat Forest quality rebuild (task 494) is on main as 4.0.17; owner device/child acceptance remains open.

See `project/tasks/ACTIVE.md`.
