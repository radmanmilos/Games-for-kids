# Active tasks

Only **NEW / IN PROGRESS / DEFERRED** tasks live here (budget: 20 KB, checked by `node tools/check_docs.js`). Every finished task is in `archive/tasks/`, one line each in `INDEX.md`.

## Status legend

- NEW: not started
- IN PROGRESS: being worked on (say who/what model, and the date)
- DONE: completed (a dated note: who (tool + model), what, why)
- REVERTED / FIXED / DEFERRED / ABANDONED / RETIRED: terminal or parked (the note says why)

## How to work with this file

1. **Start:** add `- N. NEW — <title> (<date>, <tool/model>)` at the top of *Open tasks*. N = the "next task number" in `INDEX.md`. Flip it to IN PROGRESS when you start.
2. **Finish:** mark it DONE with a dated note: who (tool + model), what, why. Keep the entry short; put long reasoning in the entry only if a future session needs it.
3. **End of session:** run `node tools/archive_tasks.js`. It moves DONE / FIXED / REVERTED / ABANDONED / RETIRED entries to `archive/tasks/` and adds their `INDEX.md` lines. (`--dry-run` shows what would move.)
4. **Do** not copy the task into README, CONTRIBUTING or STATUS. `project/STATUS.md` is overwritten at session end instead.

## Open tasks
- 490. IN PROGRESS — Make Башта боја vessels unmistakably distinctive, pouring choreography visibly complete, and add a signature living-garden mechanic (2026-12-20, GitHub tools/ChatGPT/GPT-6) — Implemented five distinct vessel silhouettes and ornaments, strengthened the cat goal vessel, corrected progressive SVG stream drawing, and added the firefly pollinator: a completed colour vase blooms and sends a glowing firefly toward a legal next destination without auto-playing. Merged to main in PR #38 (squash commit `f3add3dac1aaf5ae5f8cd0054a6a8d31a134adf2`, app version 4.0.13). CI run 50755628761 passed Fast, Water Sort logic/browser smoke, four-viewport visual review, screenshot writeback and Release QA; extended Chromium/WebKit matrix was skipped. Runtime/docs copies and offline hashes were synchronized. Physical Android-tablet and real-child playtests remain owner-run checks, so task stays open pending those acceptance checks.
- 488. IN PROGRESS — Башта боја enchanted-garden expansion (2026-12-19, GitHub tools/ChatGPT/GPT-6) — Implemented and merged in PR #36 to main as release 4.0.11 (merge `e55dd599a3acdb3186db77d5f38fd41cbf0f83fb`). Adds 16 deterministic stages across four garden chapters, colour-locked flower-goal vases, guided hints, chapter progress, richer glass/pour/celebration effects and updated four-viewport screenshot review. PR CI run 50488810821 passed Fast, Water Sort logic/browser smoke, Release QA and four-viewport visual review; CodeQL passed on final screenshot commit. Owner Android-tablet and real-child playtests remain open and are not represented as completed.
- 473. NEW — Owner play-test confirmation (2026-12-01, OpenCode/Big Pickle) — all automatable work for 4.0.6 is complete (`kitty_smoke` 55/0, `check_fast` 10/10, `check_release` 41 tools/1751 checks/0 fail); the parent/owner still needs to: (1) tap and hold ◀/▶/jump in Мала истраживачица on the real tablet and confirm the hero walks/jumps; (2) confirm Мала авантура Level 1 completion feel and the 4.0.6 visual/tablet gates after CI publishes; (3) approve any remaining visual/device/child gates in tasks 453 and 467. No code changes are pending.
- 467. IN PROGRESS — Cat Forest village expansion and visual/UX refactor (2026-11-30, ChatGPT/GPT-6) — Feeding UX correction: three-dimensional bowls remain projected to authored porch anchors. Latest CI run 46402960704 passed syntax, generated-artifact, docs, art and hub stages but failed offline inventory because pages/cat_forest.html changed without its SHA-256/byte-count entry being rebuilt. The short-landscape tray fix is committed. CI run 46403607754 confirmed the byte count but rejected the previously calculated SHA-256; this follow-up replaces it with a hash independently checked against the standard SHA-256 test vectors. The short-landscape tray fix is in main; a new explicit non-overlap assertion is added to the Cat Forest smoke so the bowl/tray hit-target regression is exercised on the fixed layout. The first follow-up CI passed Fast, offline E2E and axe (0 violations) but Release QA exposed a stale test stub in games_map_negtest.js: its synthetic map omitted the already-existing Cat Forest scene-SVG mapping. The stub now mirrors that mapping. Follow-up CI run 46404976421 still failed only in `cat_forest_smoke.js` (short-landscape 844x390 hit-test, 2 fails); fix commit 179eaac ("release: bump to 4.0.1 and finish Cat Forest short-landscape fix") passed CI run 46416561641, and 788505f passed run 46877413776. Main CI is green (latest run 50758497019 success on 1ba2ff9, 2026-12-21). Screenshot review, manual visual review, owner visual approval, real-device and child playtesting remain open.
- 435. NEW — Gate 5: family rollout (pipes, enemies/walkers, goals) (2026-11-08, OpenCode/Nemotron-3.5-Super-VL)
- 436. NEW — Gate 6: 11-world regression, screenshots, docs sync, commit (2026-11-08, OpenCode/Nemotron-3.5-Super-VL)
- 437. NEW — Little Explorer full review + gameplay screenshots all worlds (2026-11-09, OpenCode/Big Pickle) — capture character-selection + in-game PLAY states for ALL 11 worlds (spring, summer, autumn, winter-explorer, underground, cave, water, savanna, japan, northpole, egypt) at 4 viewports: phone portrait (390×844), phone landscape (844×390), tablet (1024×800), desktop (1280×720). Verify art alignment (backgrounds, platforms, pipes, collectibles, goal, hero, enemies) and Serbian UI text readability. Output to resources/General_reviews/Screenshot_Review/. Output per-world contact sheets + per-viewport grid. Also verify Gate 5 art (terrain, pipes, enemies, walkers, goals, collectibles, hazards, decor) renders correctly in-game. Progress 2026-12-21 (Freebuff/Buffy, task 492): all 11 world PLAY states captured at the 4 standard review viewports (phone/tablet portrait + landscape) as `explorer__<viewport>__<WORLD>.png` in `Screenshot_Review`, and phone-landscape shots of all 11 worlds reviewed with portrait/tablet samples. Still open: goals/enemies not visible in the opening frame, desktop 1280×720 and 1024×800 viewports from the original request, and per-world contact sheets / per-viewport grids.
- 444. NEW — Art reorganization Phase 3: generate missing terrain tiles for all 11 worlds via Cloudflare
- 445. NEW — Art reorganization Phase 3: generate missing pipes for remaining 10 worlds via Cloudflare
- 446. NEW — Art reorganization Phase 3: generate missing enemies (mouse, mole, bat, piranha, snake, oni, penguin, scorpion)
- 447. NEW — Art reorganization Phase 3: generate missing walkers (ladybug, bee, hedgehog, snowman, worm, spider, crab, meerkat, panda, scarab)
- 448. NEW — Art reorganization Phase 3: generate missing goals (house, mine, cave, submarine, hut, torii, igloo, pyramid)
- 449. NEW — Art reorganization Phase 3: generate missing collectibles (strawberry, watermelon, apple, carrot, banana, shell, grape, rice-ball, gift, star, heart)
- 450. NEW — Art reorganization Phase 3: cut out + QA all new assets (asset_cutout.js → 512×512 WebP ≤60 KB, asset_qa.js verification)
- 451. NEW — Art reorganization Phase 4: regenerate sw-cache-list.json + offline-manifest.json, sync docs/ mirror
- 452. NEW — Art reorganization Phase 5: run full validation (check_fast.js + check_release.js + game smokes)
- 391. ASSESSED (limited) — Compare portrait scale measured at all four viewports.
- 392. LIMITED — Portfolio playtesting Sessions A–D require a real device.
- 396. LIMITED — Manual accessibility and input-interruption checks require a real device.
- 398. LIMITED — Measure performance and resilience on representative modest Android hardware.
