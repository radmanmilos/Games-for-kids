# Project status

Updated: 2026-12-25
Repository: radmanmilos/Games-for-kids

## Current work — Мала истраживачица 2 polish round 1 (task 499, release 4.2.2)

- **Scenery:** every parallax layer is anchored so the painted floor sits on the level's ground line; holes show a dark earth gradient instead of the page colour.
- **Ground per world:** `E.GROUND` gives each of the nine level worlds its own body colours, lip and cap shape (grass, rock, snow, sand, mud, ash) plus a floor pattern.
- **Verticality:** all 14 levels rebuilt with floating tiers (700/620/600) and 11 moving platforms (patrol and lift); the hero is carried while she stands on one.
- **Hearts:** one pickup per level, high up; restores one heart.
- **Art:** redrawn hero (boots, belted coat, scarf, satchel, face, lantern, 1.32x the hitbox), beetle walker, frog hopper, moth flyer, floating guardian with heart pips; plank slabs with metal end caps.
- **Gates:** `explorer2_smoke` 54/0, `check_fast` 10/10, `offline_smoke.mjs`, `short_landscape_audit` green; offline manifests, `docs/` and the explorer2 review battery (16 screenshots) rebuilt. Log: `tools/.cache/task499-validation.md`.

## Previous work

- Task 498: the Дино game was retired (page, script, smoke, doc, art and hub tile removed); shared painted scenes kept for explorer2 and fastcat. Version 4.2.1.
- Task 497: Мала истраживачица 2 shipped (14 levels, four chapters, story, mini-games, save).

## Remaining owner checks

- Push to `main` to publish (nothing is pushed since task 497).
- Android-tablet playtest of 4.2.2: jump onto the floating slabs, ride both kinds of moving platform, pick up a heart, and check the new hero and enemies read well at arm's length.
- Human look at `resources/General_reviews/Screenshot_Review/explorer2__*` (INIT/PLAY/BOSS/MINI x 4 viewports).
- Older open items: tasks 391, 392, 396, 398, 437, 467, 473, 488, 490, 494.

See `project/tasks/ACTIVE.md`.
