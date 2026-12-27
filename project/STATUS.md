# Project status

Updated: 2026-12-27
Repository: radmanmilos/Games-for-kids

## Current work — Мала истраживачица 2 premium round 2 (task 501, release 4.3.0)

- **Hero art:** the explorer is now the same painted girl as Мала истраживачица 1. Six approved PNG frames (idle ×3, walk, run, jump) drawn 86 world units tall, mirrored for left, squash/stretch kept. The vector explorer remains as the fallback while the images decode.
- **HUD:** rebuilt as two compact corner cards — level number/name with a gold progress bar on the left, light counter plus drawn SVG hearts on the right. Short landscape screens hide the chapter label and shrink the cards, so the play area stays clear.
- **Controls:** input is layered (keyboard booleans + held-pointer count per action) and each touch pointer is captured by its button. Multi-touch left+jump works, a sliding finger no longer drops the press, and a very quick tap still jumps (jump cut only after 5 ticks). Coyote time 8 ticks, jump buffer 9.
- **Levels:** every level gained a secret two-step climb above its first floating slab (y 500 → 375) with two bonus lights and the level's heart on the top shelf. Lights per level: 14 now. Level 1 and 5 also gained raised ground blocks (walls).
- **CI guard:** `validate_offline.js` names the fix command in its stale-manifest failure. Negative test: bumping the version without rebuilding fails with the hint; restoring the file passes.
- **Gates:** `explorer2_reach` 59/59, `explorer2_smoke` 54/0, `check_fast` 10/10, screenshot battery refreshed (16 shots) with no browser runtime errors. Offline manifests and `docs/` rebuilt.
- **Version:** 4.3.0 (major bump, big feature drop).

## Previous work

- Task 500: reachability audit and level fixes. Version 4.2.3.
- Task 499: polish round 1 (ground, parallax, hearts, movers, art). Version 4.2.2.
- Task 498: the Дино game was retired. Version 4.2.1.

## Remaining owner checks

- Tablet play-test of all 14 levels, including that the new secret climbs feel reachable with one jump on a real finger.
