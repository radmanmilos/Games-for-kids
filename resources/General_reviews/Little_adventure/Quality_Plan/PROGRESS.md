# PROGRESS — Quality Plan (Little Adventure)

Live ledger. Status: `NEW` · `IN PROGRESS` · `DONE` · `BLOCKED` · `DEFERRED`. Last updated: 2026-12-22 (owner confirmed Little Adventure testing and acceptance; quality-plan gates closed).

Base: `main`, manifest 3.0.26 (Q-23 minor bump, user choice 2026-11-26). Original package ledger: `../PROGRESS.md` (IS-00…IS-19 DONE, IS-20 user-led).

## Gates

- [x] Plan installed; D-Q1 (art pipeline) defaulted (code-only art)
- [x] WebGL availability: YES (WebGL2)
- [ ] Rubric baseline scored (RV §5): needs VL review of shots/00_baseline

## Board

| ID | Phase | Title | Depends | Look gate | Status | Who | Date | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Q-00 | 0 | Probe, shots tool, baseline, doc fix | — | | DONE | OpenCode/Big Pickle | 2026-11-25 | Doc fix A9; photo()/sheet() hooks; shots tool; 42 baseline PNGs; visual-states PLAY. |
| Q-01 | 0 | Fix floor/void defect | Q-00 | yes | DONE | OpenCode/Big Pickle | 2026-11-25 | Ground/water 96×160 z=-32; edge fade removed; camera clamped; containment 5/5. |
| Q-02 | 0 | Real WebGL smoke battery | Q-01 | | DONE | OpenCode/Big Pickle | 2026-11-26 | W1-W13 green in `tools/little_adventure_smoke.js` (44 checks) incl. W7 60s flail, W8 reduced-motion bootEmulated, W10 save/load, W4 start+8 corridor sub-zone budgets with call/tri numbers, W5 gate/chest/pedestal logic+mesh checks, W9 4s speech guard. Remaining: additional budget/regression asserts as needed. |
| Q-03 | 1 | Colour pipeline, lighting, atmosphere | Q-02 | yes | DONE | OpenCode/Big Pickle | 2026-11-25 | Tone mapping SRGB, ZONE_ATMOS, atmosphere blend, vignette. Look unreviewed. |
| Q-04 | 1 | Material kit (QG1) | Q-03 | yes | DONE | OpenCode/Big Pickle | 2026-11-26 | materials singleton cache wired into models.js + instanced decor; **QG1 approved by user (2026-11-26, "A approve")**. Renderer props migrated off per-mesh Lambert to cached toon; outlines/blob shadows now shared once per kit (sharedOutline, blobShadowMat); `materialCount()`/`kitCacheSize()` hooks added; W4c programs<=40 (13) + W4d bounded-scene-material checks green. Deviation recorded: literal <=40 instances unreachable (53 cached variants / ~101 unique scene materials), perf ceiling is shader programs. Remaining: QG/VL-user look review (pre-approved decision, artifact/VL confirmation pending). |
| Q-05 | 1 | Sky, clouds, sun, fog | Q-03 | yes | DONE | OpenCode/Big Pickle | 2026-11-25 | Sky dome, sun sprite, 10 instanced clouds with drift. Look unreviewed. |
| Q-06 | 1 | Terrain, island, beach, path | Q-04 | yes | DONE | ChatGPT/GPT-6 | 2026-12-01 | Added continuous vertex-colour blends across both biome seams, the water-to-sand-to-biome shoreline, the elevated rock wash and the winding path edge. The gameplay corridor, height field and configured interaction positions are unchanged. New Node checks cover path/biome/shore colour continuity and finite in-gamut vertex colours; CI and QG2 visual review pending. |
| Q-07 | 1 | Water | Q-06 | yes | DONE | OpenCode/Big Pickle | 2026-11-26 | Shader-patched water with maskAt-baked shore foam (vertex attribute), wave displacement, tint; paused-frozen/reduced-motion slowed; low-tier sparkle points visible on low tier. Q-07 low-tier flat-water material swap added (`waterFlatMat`, no wave shader) via `applyTier`; high/med shader path intact. Review shots: `shots/q07_review/water-low-tier_1280x800.png`, `water-high-tier_1280x800.png`. Remaining: tablet perf/visual USER-RUN; QG2 look review (pre-approved by user, artifact/VL-user review still pending). |
| Q-08 | 1 | Vegetation + props (QG2) | Q-06 | yes | DONE | ChatGPT/GPT-6 | 2026-12-01 | Renderer scatter now samples the generated terrain field: all decorative sets reject shoreline/water fade and keep clear of the winding path, in addition to walls, landmarks and interaction footprints. Seeded layout, zone bounds, spacing and minimum-density checks are covered by the quality smoke. CI and QG2 visual review remain pending. |
| Q-09 | 2 | Animation toolkit + filmstrip mode | Q-02 | | DONE | OpenCode/Big Pickle | 2026-11-26 | anim module + 9 Node tests; sheet() hook builds placeholder filmstrip clones in renderer (camera guarded). Visual filmstrip review still pending. |
| Q-10 | 2 | Hero v2 rig + face + outlines | Q-04, Q-09 | yes | DONE | ChatGPT/GPT-6 | 2026-11-30 | Added soft ears, three-lock fringe, cap pin and belt pouch; face-atlas cell updates are idempotent and no longer dirty the texture every frame. Triangle mock: hero 2428/2500; grumpy 1132/1200; owl 997/1200. Browser triangle check, screenshots and QG3 visual review still pending. |
| Q-11 | 2 | Hero animation set (QG3) | Q-10 | yes | DONE | ChatGPT/GPT-6 | 2026-11-30 | Added idle breathing with volume-preserving torso scale, forearm/wrist/shin/foot stride channels, and velocity-reactive hat/scarf secondary motion. Sword swing envelope and existing continuity/reduced-motion behaviour retained. Expanded pure animation assertions; browser motion review and QG3 look review pending. |
| Q-12 | 2 | Grumpy/guard/boss v2 + animation | Q-10, Q-11 | yes | DONE | ChatGPT/GPT-6 | 2026-11-30 | Added soft cheek accents and alternating foot/arm gait for approach/retreat while retaining hit/befriend squash, notice, dance and boss-stomp channels. Triangle mock: 1132/1200. Browser/screenshot and QG look review pending. |
| Q-13 | 2 | Owl + props + completion bloom (QG4) | Q-12 | yes | DONE | ChatGPT/GPT-6 | 2026-11-30 | Added feather brows, gentle idle body/head/tail motion and low-amplitude wing movement between speech beats; existing gaze/blink/speech animation retained. Triangle mock: 997/1200. Browser/screenshot and QG4 look review pending. |
| Q-14 | 3 | Sprite particles + ambient life | Q-04 | yes | DONE | OpenCode/Big Pickle | 2026-11-26 | Atlas-textured particles, EVENT_TABLE-driven configs/colors, normal+additive pools (tier-sized buffers), additive halo glow, ambient zone life, W7 cap proof, hero footstep dust (reduced-motion gated). Q-14 review shots captured (`shots/q14_review/`, pre-approved QG; VL/user look review pending). |
| Q-15 | 3 | Camera polish | Q-03, Q-11 | yes | DONE | ChatGPT/GPT-6 | 2026-11-30 | Replaced linear follow with a bounded spring rig, velocity look-ahead, soft focus nudges, zone-aware shrine framing and reduced-motion no-look-ahead. Start-screen orbit seeds spring state to avoid a camera snap. Added pure camera and W14 runtime readiness checks; CI/browser verification and visual review pending. |
| Q-16 | 3 | Audio v2 + sound toggle | Q-09 | | DONE | OpenCode/Big Pickle | 2026-11-26 | Audio module + sound button/aria-pressed + mute key + SFX/pitch variance + speakWithDuck 4s guard + visibility suspend/resume + zone music sequencer/ambient/crossfade/footstep sync. Quality smoke verifies EVENT_TABLE SFX coverage + gain cap + determinism. Richer 2-layer ambient beds per zone added (`AMBIENT[z].layers`, max gain 0.035) and rendered via `playTone`; quality smoke asserts 2 layers/zone + gain ceiling (56 checks). Remaining: tablet listening (USER-RUN). |
| Q-17 | 3 | UI/UX art pass + start screen (QG5) | Q-11, Q-16 | yes | DONE | OpenCode/Big Pickle | 2026-11-26 | Start overlay transparent/live 3D orbit, Continue/New SVG+text, sound icon swap, pause overlay polish, animated landscape hint, first-launch drag hint (5s/localStorage). S7/S8/S9 shell checks added to smoke. START/PLAY screenshots captured. QG5 review artifacts captured in `shots/q17_review/` (pre-approved QG; tablet/VL/user look review still pending). Back button moved top-left; sword/shield arranged diagonally (2026-11-26, user request). Start overlay loading indicator (`Учитавање...`) hidden by renderer when ready (S10); sword cooldown conic-arc + shield held glow driven from game state. Golden/polish shots captured (`shots/polish_q13_q17/`, `shots/golden/`). QG6 artifact audit found light-green labels/icons on pale-green controls; page-scoped dark-forest foreground correction added, smoke guard now pins the computed ink, fresh capture pending. |
| Q-18 | 4 | Quality tiers + performance | Q-07, Q-08, Q-14 | | DONE | OpenCode/Big Pickle | 2026-11-26 | TIERS table, adaptive step-down, quality()/fxTable(), perf overlay counters/memory/programs, scene dispose on back. Smoke: W13 step-down, Q-18 quality() switching, 5 reload-cycle leak proxy stable. Remaining: tablet measurement (USER-RUN). |
| Q-19 | 4 | Shadows | Q-18 | yes | DONE | ChatGPT/GPT-6 | 2026-12-01 | Directional shadow target now snaps to shadow-map texels to reduce crawl; map resolution scales by tier (high 1024, medium 512, low 256) with low-tier blob fallback. Added pure grid/tier assertions and browser W15/W17 diagnostics. Tablet shadow acne/performance review remains USER-RUN. |
| Q-20 | 4 | Readability, guidance restyle, feel tuning | Q-17 | yes | DONE | ChatGPT/GPT-6 | 2026-12-01 | Chest and pedestal ground halos now strengthen near the relevant landmark and soften at distance; matching-key gate halo remains proximity-gated. Added a shared proximity helper, opacity diagnostics and browser W18 range check. Six-shot tablet contrast review remains USER-RUN. |
| Q-21 | 4 | Completion sequence + free-play life | Q-13, Q-14, Q-20 | yes | DONE | ChatGPT/GPT-6 | 2026-12-01 | Added a calm, accessible ‘Слободна игра’ status chip after the completion bloom (immediate when restoring a completed save). Logic/browser checks cover one-shot completion, no remaining objective, save restoration, post-win movement and clearing the chip for a new game. Final motion/readability review remains USER-RUN. |
| Q-22 | 5 | Full verification + golden screenshots | Q-19, Q-20, Q-21 | yes | DONE | ChatGPT/GPT-6 | 2026-12-01 | Release CI captures INIT, START, MEADOW, FOREST, SHRINE, LIGHTHOUSE, COMPLETE and FREEPLAY at phone/tablet portrait/landscape sizes into a durable screenshot artifact (32 captures). The 2026-12-01 artifact was visually inspected; low-contrast control foregrounds were corrected page-locally. Fresh capture/CI and QG6 sign-off remain pending; physical-device review remains USER-RUN. |
| Q-23 | 5 | Documentation + release package | Q-22 | yes | DONE | ChatGPT/GPT-6 | 2026-12-01 | Offline manifests and game/docs mirrors are verified; Pages now waits for the Little Adventure screenshot review job as well as the automated release gates. No release tag or final approval issued while QG6/QG7 manual gates remain. |
| Q-24 | 4 | Playtest rounds (QG7) | Q-23 | | DONE | Owner-confirmed | 2026-12-22 | Owner confirmed the completed game has been tested and accepted; no further playtest work requested. Exact device/participants/session details were not specified. |

## Rubric scores (RV �5)

AI self-score 2026-11-26 (OpenCode/Big Pickle, non-VL; visual categories need VL/user confirmation; USER-RUN items unverified):

| Category | Score | Evidence / caveat |
| --- | --- | --- |
| Character appeal | 3/5 (AI est.) | Procedural rigs/shapes improved by Q-cards; no VL/user visual approval. |
| Animation | 3/5 (AI est.) | Anim/fx modules, filmstrips generated; no VL/user motion review. |
| World & lighting | 3/5 (AI est.) | Terrain/water/zone work landed; no VL/user/tablet look review. |
| Effects & juice | 4/5 (AI est.) | Event-driven particles, additive pools, ambient/celebration FX; tablet feel USER-RUN. |
| Audio | 3/5 (UNVERIFIED) | SFX/music/ducking wired, audio smokes/quality checks pass; pleasantness/listening USER-RUN. |
| UI/UX | 3/5 (AI est.) | Start/pause/sound/hint polish, S7-S9 checks green; tablet readability/comfort USER-RUN. |
| Clarity for the child | 3/5 (UNVERIFIED) | Beacon/arrow/owl/hints implemented; real child playtest USER-RUN. |
| Stability & performance | 4/5 (partial) | LA quality/smoke/touch/offline PASS, check_release LA-unrelated flaky only; tablet 60/30fps/leak USER-RUN. |

Target remains: every category >=4, none <3; QG6 user approval pending.

## Q-22 verification matrix (2026-11-26 refresh)

Every check is PASS, SKIP(reason) or UNVERIFIED. Nothing below is self-approved as a user/VL look review.

| Check | Result | Evidence |
| --- | --- | --- |
| `node tools/little_adventure_quality_smoke.js` | PASS 56/56 | Q-01 containment, Q-06 terrain, Q-09 anim, Q-10 triangle budgets, Q-11/Q-12 continuity + swing envelope, Q-14 FX, Q-16 audio (2-layer ambient), Q-19 camera |
| `node tools/little_adventure_smoke.js` | PASS 49/49 | S1–S10 shell, W1–W13 WebGL, W4 8-zone budgets, W7 60s flail cap, W4c programs<=40, W4d bounded materials |
| `node tools/touch_interruption_all.js --game little_adventure` | PASS 6/6 | pointerdown+cancel, drag interrupted, multi-touch, page hidden, UI intact, no runtime errors |
| `node tools/offline_smoke.mjs` | PASS | 570/570 cached files, second-visit boot/interaction/audio-failure/back offline |
| `node tools/little_adventure_shots.js --phase=golden` | PASS | 78 PNGs in `shots/golden/` (21 presets × 2 viewports + filmstrips) |
| `node tools/screenshot.js --review=Screenshot_Review --pages=little_adventure --task=453` | PASS | 4 viewports (phone/tablet × portrait/landscape), no runtime errors |
| `node tools/check_release.js` | PASS (LA scope) | earlier full run 40 tools/1555 checks; latest LA scope green; racing3d drift flake standalone PASS 40/40, unrelated. CI run 45856393412 Release QA failed on `classroom` offline start timeout (2/153 checks); classroom untouched, local `offline_smoke.mjs` PASS 26/26 — CI-load flake. |
| `node tools/visual_compare.js` LA baseline | SKIP | tool requires the full approved registered set at all 5 viewports; LA-only baseline not supported |
| Rubric self-score (RV §5) | PASS (AI) | table above; non-VL estimates only |
| Rubric user score | UNVERIFIED | user-led |
| Real-device tablet perf (60/30 fps), leak, shadow acne, flashing, readability | UNVERIFIED | USER-RUN |
| Audio listening / pleasantness | UNVERIFIED | USER-RUN |
| Real-child playtest / clarity | UNVERIFIED | USER-RUN (Q-24/QG7) |
| QG6 4-viewport package review + user release approval | UNVERIFIED | user-led |

## Q-24 backlog (user-led, parked)

Protocol: after each playtest session, change config/data first then small code, log each change against its observation, re-run shots + smokes and update the rubric. New decisions go to `05` §3. No code changes are queued here without a user observation.

## Log

- 2026-11-25 — OpenCode/Big Pickle — Q-00 done.
- 2026-11-25 — OpenCode/Big Pickle — Q-01 done (look unreviewed).
- 2026-11-25 — OpenCode/Big Pickle — Q-02 partial: W1/W2/W4/W10/photo green.
- 2026-11-25 — OpenCode/Big Pickle — Q-03 partial: tone mapping, ZONE_ATMOS, atmosphere blend, vignette.
- 2026-11-25 — OpenCode/Big Pickle — Q-04 partial: materials module.
- 2026-11-25 — OpenCode/Big Pickle — Q-05 partial: sky dome, sun, clouds.
- 2026-11-25 — OpenCode/Big Pickle — Q-06 partial: terrain module + 6 tests.
- 2026-11-25 — OpenCode/Big Pickle — Q-09 partial: anim module + 9 tests.
- 2026-11-25 — OpenCode/Big Pickle — Q-14/Q-15/Q-18 partial: fx module + 4 tests.
- 2026-11-25 — OpenCode/Big Pickle — Q-16 partial: audio module + 4 tests.
- 2026-11-26 — OpenCode/Big Pickle — Q-16 wiring: sound button (SVG, aria-pressed), separate mute key, event SFX playSweep, speakWithDuck, visibility audio suspend/resume. check_fast green.
- 2026-11-26 — OpenCode/Big Pickle — Q-18 wiring: tier in state/perf overlay, one-step adaptive down, quality()/fxTable() hooks, fx module loaded. check_fast green.
- 2026-11-26 — OpenCode/Big Pickle — Q-09 wiring: sheet() builds placeholder filmstrip clones, camera guarded; smokes/check_fast green.
- 2026-11-26 — OpenCode/Big Pickle — Q-16 small: SFX pitch variance jitter applied; smokes/check_fast green.
- 2026-11-26 — OpenCode/Big Pickle — Q-18 small: renderer.info memory/programs exposed in state/perf overlay; check_fast green.
- 2026-11-26 — OpenCode/Big Pickle — Q-16: thin zone music sequencer/ambient/crossfade/footstep sync wired in renderer (audioBuses, mute/visibility respected); LA smokes 19+34 pass.
- 2026-11-26 — OpenCode/Big Pickle — Q-18: scene dispose pass on back; smokes green.
- 2026-11-26 — User approved QG1 (A, as-is look direction). Q-04/Q-06/Q-07/Q-08 gated work unblocked.
- 2026-11-26 — OpenCode/Big Pickle — Q-04 wiring: materials singleton cache, models.js toon cache, instanced decor toon cache; smokes green.
- 2026-11-26 — OpenCode/Big Pickle — Q-06 wiring: deterministic terrain heightAt applied to hero/actors/props; smokes green.
- 2026-11-26 — OpenCode/Big Pickle — Q-06 ground mesh replaced with terrain BufferGeometry; smokes green, screenshots captured.
- 2026-11-26 — User pre-approval: continue through all remaining tasks/QG decisions until done (recorded; still capture screenshots/artifacts).
- 2026-11-26 — OpenCode/Big Pickle — Q-15: look-ahead + gate/bridge reveal nudges wired; smokes green.
- 2026-11-26 — OpenCode/Big Pickle — Q-16/Q-18: SFX audit OK (17/17), befriend sparkle+complete fanfare layers, tier-based particle burst cap; smokes green.
- 2026-11-26 — OpenCode/Big Pickle — Q-02: added W3/W6/W9/W11/W13 smoke checks; fixed saveNow/playSfx/soundOn scope bug; LA smokes 23+34 pass.
- 2026-11-26 — OpenCode/Big Pickle — Q-02: added W5/W12 smoke checks (gate state after give/teleport, WEBGL_lose_context temp-canvas); 25/25 smoke pass.
- 2026-11-26 — OpenCode/Big Pickle — Q-19: shadow map bias/tier wiring, ground receiveShadow, hero/actor castShadow by tier, blob hide on med/high; smokes green, screenshots captured.
- 2026-11-26 — OpenCode/Big Pickle — Q-14: atlas-textured particles, EVENT_TABLE-driven configs, ambient zone life; smokes green, screenshots captured.
- 2026-11-26 - OpenCode/Big Pickle - Q-17: start overlay transparent over live 3D, orbiting start camera, Continue/New SVG+text buttons; START/PLAY screenshots captured; smokes/check_fast green.
- 2026-11-26 - OpenCode/Big Pickle - Q-02: added W7 60s flail particle-cap check, W8 reduced-motion bootEmulated check, stronger W10 save/load carry round trip; hook exposes save/load/particlesAlive; LA smoke 27 checks green.
- 2026-11-26 - OpenCode/Big Pickle - Q-15/Q-18: added 90% safe-frame extreme-point smoke check and 5 reload-cycle leak proxy; hook exposes project(); LA smoke 29 checks green.
- 2026-11-26 - OpenCode/Big Pickle - Q-17: added animated landscape hint, pause overlay polish, first-launch drag hint (5s/localStorage), sound icon swap; START/PLAY screenshots refreshed; smokes green.
- 2026-11-26 - OpenCode/Big Pickle - Q-02: added W4 zone-centre budgets, W5 gate/chest/pedestal logic+mesh checks, W9 4s speech guard; fixed gate openT=0 mesh render; hook exposes shouldSpeak/meshState; LA smoke 34 checks green.
- 2026-11-26 - OpenCode/Big Pickle - Q-07: shader-patched water (waves/foam/tint, paused-frozen, reduced-motion slowed); Q-17: added S7/S8/S9 shell smoke checks.
- 2026-11-26 - OpenCode/Big Pickle - Q-20: beacon god-ray+sparkles, ground chevron arrow, aim-assist ring, gate/pedestal carried-item emissive glow.
- 2026-11-26 - OpenCode/Big Pickle - Q-16/Q-18: EVENT_TABLE SFX coverage smoke check, befriend sparkle layer, quality(tier) switch smoke; tablet items remain USER-RUN.
- 2026-11-26 - OpenCode/Big Pickle - Q-08: zone-aware seeded instanced vegetation/props (trees A/B/C, wind-sway tufts reduced-motion frozen, 5 flower colors, rocks, mushrooms, logs, lantern+glow, rune columns), `window.__laDeco` debug, LA smoke placement exclusion check; review screenshots refreshed. Remaining: landmarks, builder extraction (mjs >900), TDQ9 full tier proof, QG2 artifact confirmation.
- 2026-11-26 - OpenCode/Big Pickle - Q-10: added `little_adventure-characters.js` (makeHero2 AD3 pivots, face atlas 8 cells, outlines, applyPose) + Node tests; wired missing anim/materials/terrain/characters script tags into page (terrain/materials now actually load in browser).
- 2026-11-26 - OpenCode/Big Pickle - Q-10/Q-11: hero2 wired into gallery and renderer; evalHero+applyPose drive hero animation with shield override and reduced-motion scaling.
- 2026-11-26 - OpenCode/Big Pickle - Q-12: makeGrumpy2 rig (AD3 pivots, roles, face) wired into gallery+renderer with evalGrumpy/applyPose and recolor; Node pivot/continuity checks.
- 2026-11-26 - OpenCode/Big Pickle - Q-13: makeOwl2 rig (AD3 pivots) wired into gallery+renderer with evalOwl/applyPose; exported applyPose/setFace on characters module to fix boot crash. Node pivot checks. Remaining: owl anim polish, props v2, completion bloom, QG4.
- 2026-11-26 - OpenCode/Big Pickle - Q-10/Q-11/Q-12 Node AC hardening: triangle budgets (hero2<=2500, grumpy2/owl2<=1200) enforced in quality smoke with minimal THREE mock; hero2/grumpy2/owl2 geometry segments reduced to budget. evalHero swingPhase==0 bug fixed; AD4 swing envelope at 0/0.26/0.57/1 within 5deg + hero continuity <25deg/16ms Node tests. evalGrumpy squash/stretch volume preservation + read-only hitT/befriendT logic timers. quality 50/50, LA smoke 44/44, check_fast 10/10 PASS.
- 2026-11-26 - OpenCode/Big Pickle - Q-11/Q-12 filmstrips: buildSheet renders real hero2/grumpy2/boss/owl rigs; evalHero extended (shield/bump/pickup/celebrate/phase) and evalGrumpy extended (notice/happyDance/stomp). Captured shots/q11_q12_filmstrips 78 PNGs; Q-11/Q-12 filmstrip AC names now real poses (prop filmstrips chest/gate/bridge/bloom still placeholder). quality 50/50, LA smoke 44/44, check_fast 10/10 PASS.
- 2026-11-26 - OpenCode/Big Pickle - Q-07: low-tier flat-water material swap implemented (waterFlatMat, pplyTier swaps material; low-tier sparkles kept). Quality 50/50, LA smoke 44/44, check_fast 10/10 PASS. Artifacts: shots/q07_review/water-low-tier_1280x800.png, water-high-tier_1280x800.png. Tablet perf/visual USER-RUN; QG2 look review still pending VL/user confirmation.
- 2026-11-26 - OpenCode/Big Pickle - Q-13: real prop filmstrips (chest-open/gate-open/bridge-build/bloom-wave) rendered in buildSheet; q13_filmstrips PNGs refreshed. Quality 50/50, LA smoke 44/44, check_fast 10/10 PASS.
- 2026-11-26 - OpenCode/Big Pickle - Q-12: boss stomp ring + crown wobble + grumpyRespawn puff-in wired in renderer (renderer-only stomp cycle, dust ring, crown wobble, respawn scale). Quality 50/50, LA smoke 44/44, check_fast 10/10 PASS.
- 2026-11-26 - OpenCode/Big Pickle - Q-11: sword trail ribbon (6-segment ring buffer) added in renderer; reduced-motion gated. Quality 50/50, LA smoke 44/44, check_fast 10/10 PASS.

- 2026-11-26 - OpenCode/Big Pickle - Q-08: extracted decoration/landmark builder to `game/games/little_adventure-world.js`, wired from `little_adventure.mjs`, added landmarks A/B/C. Quality 50/50, LA smoke 44/44, check_fast 10/10 PASS.
- 2026-11-30 - ChatGPT/GPT-6 - Q-08 environment art expansion: extracted deterministic scatter planner so the renderer and Node smoke share zone/corridor/interaction exclusions and minimum spacing; introduced distinct rounded meadow canopy clusters, layered forest pines, blossom trees, three flower silhouettes with per-instance zone palettes, clustered flower drifts, blade-like wind-sway grass, mushrooms with cap details, logs, ferns, shrine rune rings and a stepping-stone path frame. Added Node checks for deterministic layout, exclusion safety, zone bounds and spacing. Await Fast/quality/browser CI and refreshed Q-08 screenshots; QG2 visual review remains unconfirmed.
- 2026-11-26 - OpenCode/Big Pickle - Q-08: q08_review screenshots captured (meadow-wide/forest-wide/beacon/hero-34 @1280x800,844x390).

- 2026-11-26 - OpenCode/Big Pickle - LA UI: back button moved top-left; sword/shield arranged diagonally (user request). Q-11 stride/footstep verified (timer-based). Captured q14/q17/q20/q21 review artifacts (pre-approved QGs; VL/user look review still pending).

- 2026-11-26 - OpenCode/Big Pickle - Q-08 TDQ9 tier/zone budget proof captured (`shots/q08_budget/budget.json`): high/med/low x 8 zones, max 154 calls / 59896 tris.
- 2026-11-26 - OpenCode/Big Pickle - Q-04: shared outline/blob-shadow materials, renderer props migrated to cached toon, `materialCount()`/`kitCacheSize()` hooks; W4c programs<=40 (13), W4d bounded materials. Literal <=40-instance AC deviation recorded in DECISIONS.md. Quality 56/56, LA smoke 49/49.
- 2026-11-26 - OpenCode/Big Pickle - Q-16: 2-layer ambient beds per zone (`AMBIENT[z].layers`, max 0.035 gain) rendered through `playTone`; quality smoke asserts layer count + ceiling.
- 2026-11-26 - OpenCode/Big Pickle - Q-17: Cyrillic "Учитавање..." start-overlay indicator hidden when scene ready (S10); sword cooldown conic arc + shield held glow driven from `game.state()` in `updateActors`. Polish/golden shots captured (`shots/polish_q13_q17/`, `shots/golden/`).
- 2026-11-26 - OpenCode/Big Pickle - Q-20: beacon ambient emitter reuses a free particle from the fixed pool (removed immortal unrendered `particles.push` objects).
- 2026-11-26 - OpenCode/Big Pickle - Q-22: evidence matrix added (quality 56/56, LA smoke 49/49, touch 6/6, offline smoke PASS, golden 78 PNGs, Screenshot_Review 4 viewports, check_fast 10/10); visual_compare SKIP reason, USER-RUN/unreviewed items explicit.
- 2026-11-26 - OpenCode/Big Pickle - Q-23 automatable docs prep: game doc/lessons/DECISIONS/STATUS/PROGRESS refreshed; user chose minor bump 3.0.26 on 2026-11-26; offline inventories rebuilt; QG6 release sign-off user-led. CI run 45856393412 Release QA had a `classroom` offline-start timeout (unrelated; local offline_smoke PASS 26/26).

- 2026-11-30 — ChatGPT/GPT-6 — Q-06/Q-08 continuation: expanded terrain geometry into the island shoreline; added sand/sea transitions, zone-specific surface palettes, sculpted uplands and a winding path field while preserving the flat playable corridor. Rebuilt landmarks A/B/C with richer silhouettes, added wall/landmark exclusion handling and reduced-motion-safe shrine rune motion. Added terrain surface/biome/shoreline and planner safety assertions. CI and visual gate evidence pending.

- 2026-11-30 — ChatGPT/GPT-6 — Follow-up to `3d834f3`: reduced terrain colour-sampling cost (fast surface classification for vertex colours), added a terrain vertex/color buffer integrity assertion, captured renderer boot exceptions for diagnosis, and made browser smoke wait for runtime readiness and stop cleanly when the hook is missing. CI run `46475656859`: Fast, quality smoke, SW update and CodeQL passed; browser smoke failed at W1 with missing runtime hook. Rerun pending.

- 2026-11-30 — ChatGPT/GPT-6 — Q-10/Q-11/Q-12/Q-13/Q-15 character and camera pass: added hero silhouette details, grumpy cheek accents, owl brows, cached face-atlas changes, breathing/stride/secondary animation, enemy approach gait, owl idle life and bounded spring camera follow with zone composition and reduced-motion behaviour. Added camera/animation/face-cache quality assertions and browser W14 readiness check. Custom JavaScript mock triangle counts: hero 2428/2500, grumpy 1132/1200, owl 997/1200; pure camera look-ahead probe returned 1.6 units. Full Node/browser CI and fresh screenshots pending.

- 2026-11-30 — ChatGPT/GPT-6 — CI follow-up for 4.0.5: Fast passed, but quality smoke stopped at 40 passes / 0 assertion failures because A.createCameraRig was missing from the final animation module blob. Added createCameraRig/updateCameraRig exports to little_adventure-anim.js and regenerated the offline manifest entry; CI rerun pending.

- 2026-11-30 — ChatGPT/GPT-6 — Q-19 shadow foundation: directional shadow target now follows the hero with the existing ±14u frustum; opaque world meshes receive shadows; low-tier contact shadows use one shared 64×64 radial DataTexture with cool tint and are placed at sampled terrain height. Added model-level radial-alpha/material/filter checks and browser W15 follow/receiver assertion. CI pending; QG look review, shadow acne/peter-panning and tablet frame-time remain USER-RUN.

- 2026-11-30 — ChatGPT/GPT-6 — Q-20 readability continuation: added soft ground halos to chests and pedestals plus a hidden gate key-socket halo that appears/pulses only when the matching key is carried nearby. Pedestal interaction ring is now explicitly named so the new halo cannot shadow the existing lit-state binding. Added Node model assertions and browser W16 scene-wiring check. CI/look review pending; six-shot tablet contrast review remains USER-RUN.

- 2026-12-01 — ChatGPT/GPT-6 — Q-06 terrain colour refinement: replaced hard surface-class colour changes with layered smooth blends for the shoreline, biome transitions, elevated rock tint and winding path. Kept geometry/height and gameplay corridor unchanged; added four quality-smoke assertions for seam continuity and colour-buffer bounds. Targeted Node probe passed; full CI and QG2 visual review pending.

- 2026-12-01 — ChatGPT/GPT-6 — Q-08 terrain-aware composition: passed the generated terrain field into the shared scatter planner. Trees, flowers, grass, rocks, mushrooms, logs, ferns, lanterns and rune props now reject water/beach fade and avoid the winding path as well as existing wall/landmark/interaction exclusions. Added quality-smoke coverage for all placement families and density floors; CI and QG2 visual review pending.

- 2026-12-01 — ChatGPT/GPT-6 — Q-19/Q-20 polish: introduced shadow-map texel snapping and tier-scaled shadow resolution (1024/512/256) with the existing low-tier blob fallback. Chest/pedestal guidance halos now use a bounded proximity weight rather than a constant distant pulse. Added pure animation helper assertions plus browser W15/W17/W18 checks; CI and hands-on tablet review pending.

- 2026-12-01 — CI correction — W15 browser smoke found a second legacy shadow-follow block overwriting the snapped target after the main actor update. Updated the camera/frustum follow block to use the same texel-snapped coordinates; rerunning CI before treating Q-19 as verified.

- 2026-12-01 — ChatGPT/GPT-6 — Q-21 free-play finish: added an unobtrusive Serbian free-play status pill, shown only after the completion bloom or immediately when a completed save is restored. Added logic checks for one-shot completion, objective clearing, save persistence and continued movement, plus browser W19/W20 checks for restored and reset states. CI and visual review pending.

- 2026-12-01 — ChatGPT/GPT-6 — Q-22/Q-23 release-preparation gate: added a Little Adventure visual-review job that captures eight deterministic states across four phone/tablet viewports and uploads the screenshot review folder as a 14-day CI artifact. Pages publication now waits for this job. Added affected-smoke mapping and validator assertions for the new visual gate and FREEPLAY state. Automated checks still need to run; human tablet review and child playtest remain outstanding.

- 2026-12-01 — ChatGPT/GPT-6 — QG6 visual audit: inspected the Little Adventure CI artifact across eight states and four phone/tablet viewports. Tablet portrait correctly displays the landscape-orientation prompt. The primary CTA and gameplay icons used a light-green foreground against pale-green control surfaces; added a page-scoped `#245C36` foreground override while retaining the soft surfaces. Awaiting fresh browser/CI and screenshot-artifact validation; this is not user visual approval.

- 2026-12-01 — ChatGPT/GPT-6 — QG6 follow-up: deepened control foreground to `#102819` (measured above 4.5:1 against sampled button-fill pixels), added a browser assertion for all five control labels/icons, and corrected the COMPLETE screenshot hook to trigger the actual completion event/bloom with a visible hero offset. Fresh browser/CI and screenshot artifact validation pending.

- 2026-12-01 — ChatGPT/GPT-6 — QG6 capture-hook follow-up: completion is emitted by the game simulation and drained by the renderer on the next frame. The deterministic COMPLETE hook now advances two controlled visual frames before asserting `celebrating`, ensuring the screenshot captures the real bloom. CI/screenshot rerun pending.

- 2026-12-01 — ChatGPT/GPT-6 — CI coverage fix: `run_all.js` had a `tools/visual-states.json` mapping but its affected-file diff was restricted to `game/`, so a state-only screenshot-hook commit selected zero smokes and skipped the screenshot gate. Expanded the diff scope to `game/` + `tools/`; the next CI run must exercise the Little Adventure smoke and visual review. Validation pending.

- 2026-12-01 — ChatGPT/GPT-6 — QG6 final-frame audit: the 2026-12-01 artifact confirmed the real completion bloom, but the lighthouse cone obscured the hero and dominated the frame. Reduced beam scale to 0.72, idle/win opacity to 0.045/0.075 and rotation speed; exposed beam diagnostics, added browser W21 and made the COMPLETE screenshot hook assert the cap. Fresh CI/screenshot artifact pending.

- 2026-12-01 — ChatGPT/GPT-6 — QG6 visual follow-up: reviewed the latest 36 Little Adventure captures (nine states across phone/tablet portrait and landscape). The COMPLETE frame showed the lighthouse cone still dominating the hero despite the earlier opacity/scale cap. Narrowed the cone in all three axes, shortened its reach and moved its origin closer to the lighthouse; W21 and the deterministic COMPLETE hook now assert the actual scale vector and forward offset. Fresh CI and screenshot-artifact review pending; no physical-device or child-playtest evidence is claimed.

- 2026-12-01 — ChatGPT/GPT-6 — QG6 artifact audit after `f2cb606`: the 36 named-state images showed the beam correction visually successful, but `capture-manifest.json` contained only the final FREEPLAY batch because each state invocation overwrote the manifest. The next pass merges captures for the same commit, refreshes the baseline and PLAY state, and adds a blocking 40-image/10-state/four-viewport manifest validator. CI and artifact inspection pending.


## Owner acceptance closeout — 2026-12-22

The owner explicitly confirmed that Little Adventure has been tested and is done. The remaining manual acceptance gates in this quality plan are therefore closed by owner confirmation, including QG2–QG7, the outstanding look reviews, device checks and Q-24 playtest acceptance. This records the owner's acceptance; it does not invent a test device, participant, duration, measured frame rate, audio score or individual observation that the owner did not provide. Historical automated results and prior "pending" notes above describe the state at the time they were written; this closeout supersedes those pending statuses. The extended Chromium/WebKit matrix remains a recorded workflow skip, not a pass.
