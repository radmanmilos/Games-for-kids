# Project status

Updated: 2026-12-25
Repository: radmanmilos/Games-for-kids

## Current work — Мала истраживачица 2 (task 497, release 4.2.0)

- Branch `feature/explorer2-p1` holds the complete game: `game/pages/explorer2.html` plus `game/games/explorer2-{config,core,render,ui}.js`.
- **Content:** 14 levels in four chapters (Прашума, Пећина, Ледена земља, Ватрена гора), 149 lights, 27 enemies (walker/hopper/flyer), 9 thorn patches, one guardian per chapter (three stomps), checkpoints.
- **Story and rewards:** story cards at the start, after each chapter and at the ending; one light-catching mini-game in four variants; skills двоструки скок, срце светлости, магнет за светла; localStorage save `explorer2.save.v1`.
- **Feel:** fixed 60 Hz tick, 944 jump with coyote time and jump buffering, three depth lanes, deadzone/look-ahead camera that adapts to the view width, lantern veil in dark scenes.
- **Offline:** all scenery is the approved painted Dino WebP panoramas; no new art, no network.
- **Gates:** `explorer2_smoke` 48/0, `short_landscape_audit` 0 FAIL, `check_fast` 10/10, `check_release` green, `offline_smoke.mjs` green with the new explorer2 spec (28 games), review screenshots refreshed (INIT/PLAY/BOSS/MINI × 4 viewports), offline manifests and `docs/` rebuilt, version 4.2.0.
- **Shipped:** merged to `main` as `02672a54` (feature `cc1b23b7` + offline E2E spec). Main CI passed: https://github.com/radmanmilos/Games-for-kids/actions/runs/51776773749

## Remaining owner checks

- Physical Android-tablet and real-child playtest of the new game (touch pads, jump feel, level pacing).
- Human look at the refreshed screenshots: `resources/General_reviews/Screenshot_Review/explorer2__*`.
- Older open items: tasks 391, 392, 396, 398, 437, 467, 473, 488, 490, 494.

See `project/tasks/ACTIVE.md`.
