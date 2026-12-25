# Project status

Updated: 2026-12-25
Repository: radmanmilos/Games-for-kids

## Current work — Дино retired (task 498, release 4.2.1)

- The Дино game is removed: page, game script, smoke, doc, hero sprites and its 7 private painted art files; registry entry, hub button, Serbian title, offline E2E spec and review screenshots are gone too.
- **Kept on purpose:** `game/assets/scenes/scene-dino-*.webp` (explorer2 and fastcat draw them), the shared adventure engine (drive/fly modes) and its CSS.
- **Gates:** `check_fast` 10/10, `hub_smoke`, `adventure_smoke`, `short_landscape_audit`, `offline_smoke.mjs` (27 game buttons) and both registry guards green; offline inventories and `docs/` rebuilt.
- Branch `feature/explorer2-p1` deleted (was already gone on the remote); the old `task291` stash dropped. No stashes and no extra branches remain.

## Previous release — Мала истраживачица 2 (task 497, 4.2.0)

- 14 levels, four chapters, story cards, four mini-game variants, three skills, save `explorer2.save.v1`; merged to `main` (`02672a54`) and published.

## Remaining owner checks

- Push this task to `main` to publish (nothing is pushed yet).
- Physical Android-tablet and real-child playtest of Мала истраживачица 2 (touch pads, jump feel, level pacing) — checklist given in chat.
- Older open items: tasks 391, 392, 396, 398, 437, 467, 473, 488, 490, 494.

See `project/tasks/ACTIVE.md`.
