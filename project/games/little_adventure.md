# 🏝️ Мала авантура (Little Adventure)

A cozy 3D isometric island adventure for children: explore the village, enter houses, caves and a castle, collect coins and keys, open chests, solve sequence puzzles, and meet distinct gentle enemies. The original meadow/forest/shrine quest remains part of the same world. Pure logic engines + Three.js renderer. Expansion plan: `resources/General_reviews/Little_adventure/`.

## Where

- Engine: `game/games/little_adventure-logic.js` (`window.little_adventureLogic`)
- Models: `game/games/little_adventure-models.js` (`window.little_adventureModels`)
- Expansion rules: `game/games/little_adventure-expansion.js` (`window.little_adventureExpansion`) — deterministic locations, exits, coin collection, inventory, chests, locks, puzzle sequences, enemy defeat and save migration
- Renderer: `game/games/little_adventure.mjs` (`window.startlittle_adventure`, sets `window.__little_adventure`)
- Page: `game/pages/little_adventure.html` · Registry: `game/data/app-registry.js` (`little_adventure`, `screenshot:true`, `offline:true`, `toddler:false`, `hubOrder:13`)
- Title: `game/data/serbian.js` (`titles.little_adventure`)
- Smoke: `tools/little_adventure_smoke.js`, `tools/little_adventure_logic_smoke.js`, `tools/little_adventure_expansion_logic_smoke.js`

## Constants and data

Every original-world tunable lives in `window.little_adventure_CONFIG` (`game/games/little_adventure-config.js`). The expansion module owns fixed location, coin, chest, puzzle, enemy and lock definitions. Keep gameplay rules deterministic and testable outside the renderer.

## Test hook (`window.__little_adventure`, TD §8)

`state()` (original logic snapshot plus `{frameMs,dpr,drawCalls,triangles,textures,geometries,programs,webgl,motionScale,particlesAlive,particleCap,materialCount,kitCacheSize,celebrating,cameraFollow,expansion}`; `expansion` contains current location, return depth, coin total/IDs, inventory, chest/puzzle/enemy/lock flags and puzzle progress) · `seed(n)` · `pause()` / `resume()` / `step(ms)` · `setStick(x,y)` · `swing()` · `shield(bool)` · `teleport(x,z)` · `give(itemId)` · `setHits(id,n)` · `reset()` · `forceSlow(bool)` · `photo(name)` (jump to a named deterministic scene, paused) · `meshState()` (original props plus expansion-enemy visibility) · `sheet(name,frames)` (filmstrip) · `setPose(actor,id,t)` · `quality(tier)` · `fxTable()` · `materialCount()` · `kitCacheSize()` · `data {cfg}`. Set only when WebGL booted. `materialCount()` counts unique material instances in the live scene; `kitCacheSize()` counts all cached variants (including filmstrip-only ones) and is intentionally larger.

## Determinism recipe

`seed(7)` → `pause()` → drive with `step(50)`; poll to a named phase (e.g. `state().gates.G1.open`) instead of a fixed long `step(N)`.

## Save

`localStorage['little_adventureSave']` keeps the original v1 core fields (`gates`, `chests`, `bushes`, `items`, `befriended`, `pedestals`, `bridge`, `complete`) and adds an optional `expansion` object. The expansion object has its own `v:1` schema for location/return stack, collected coins, inventory, chest/puzzle/enemy/lock flags. A legacy core-only save remains valid; missing expansion data starts the new layer at the island defaults. Invalid expansion data is rejected without replacing the active state.

## Reduced motion

Every animation checks `window.REDUCED_MOTION`; `motionScale` is 0 under reduced motion. Assert with `bootEmulated`, not the host default.

## Gotchas

- `hidden` hub tile until IS-19 (G4 approved).
- Models are primitives only; `?gallery=1` lays them out for review.
- Dir shadow map (1024, PCFSoft) by tier; blob shadows are used only on low tier.

## Modules (quality pass)

- little_adventure-anim.js � easings, spring, springChain, envelope, blend, idleNoise, evalHero/evalGrumpy/evalOwl, sheet/filmstrip. Pure, Node-testable.
- little_adventure-materials.js � toon ramp (3-step DataTexture), shared material cache, outline (inverted hull), vertex-AO helper, wind patch.
- little_adventure-characters.js � makeHero2, makeGrumpy2, makeOwl2, paintFaceAtlas, applyPose. Rigs expose userData.pivots (named) + userData.materials + userData.rest.
- little_adventure-terrain.js � generate(cfg, seed) -> heightAt, maskAt, pathAt, vertex data. Pure, Node-testable.
- little_adventure-fx.js � EVENT_TABLE (16 events), TIERS (low/med/high), particleCapFor, cameraNudge. Pure data + helpers.
- little_adventure-audio.js � SFX recipes, AMBIENT, SCORE, sequencer (deterministic), maxGain. AMBIENT has 2 quiet layers per zone. Pure data + helpers.
- little_adventure-world.js: seeded zone-aware vegetation/props, rectangular wall + landmark exclusion planner, and three authored biome landmarks with reduced-motion-safe shrine animation (buildDecor).

## Rig contract (TDQ S2)

A rig builder returns a THREE.Group with userData.pivots = { name: Object3D } for every pivot named in AD S3; missing pivot = Node test failure. Poses applied by name via applyPose(rig, pose). Spring chains advanced by renderer with little_adventureAnim.springChain.

## Animation table (AD S4)

evalHero/evalGrumpy/evalOwl are pure functions of (state, t, opts) returning pivot transforms. Filmstrips use sheet(name, frames) clones posed at evenly spaced t.

## Tiers (TDQ S9)

| Tier | DPR cap | Draw calls | Triangles | Particles | Shadows | Water | Ambient |
| --- | --- | --- | --- | --- | --- | --- | --- |
| low | read `cfg.budget` / `fx.TIERS` | <=154 (measured) | <=59896 (measured) | smallest pool | blob only | `waterFlatMat` (no wave shader) | sparse |
| med | read `cfg.budget` / `fx.TIERS` | read TIERS | read TIERS | mid pool | dir map off | wave shader | 2 layers |
| high | read `cfg.budget` / `fx.TIERS` | read TIERS | read TIERS | full pool | 1024 PCFSoft | wave shader | 2 layers |

Adaptive step-down only (never up). Per-zone measured proof: `resources/General_reviews/Little_adventure/Quality_Plan/shots/q08_budget/budget.json`.

## How to add things

- **Animation:** add a pure `evalX` case in `little_adventure-anim.js`, expose it via `filmstrip` pose names, add a Node AC to `tools/little_adventure_quality_smoke.js`, then capture `node tools/little_adventure_shots.js --phase=<card>`.
- **Zone:** add the `ZONE_ATMOS` entry in `little_adventure.mjs`, a matching `AMBIENT` entry in `little_adventure-audio.js`, and a `buildDecor` branch in `little_adventure-world.js`; add the zone centre to the W4 budget loop in `tools/little_adventure_smoke.js`.
- **Prop:** build it in `little_adventure-models.js` using `mat()` from the shared kit (never `new THREE.Mesh*Material` in a builder); place it via config + `buildDecor`; verify the placement-exclusion and material-count smokes.
- **UI feedback:** drive it from `game.state()` in `updateActors` (as the sword cooldown arc and shield glow do) so keyboard and touch stay in sync; add an S-check to `tools/little_adventure_smoke.js`.

## Release gate recipe

`node tools/little_adventure_quality_smoke.js` → `node tools/little_adventure_smoke.js` → `bash tools/sync-docs.sh` → `node tools/build_offline.js` → `bash tools/sync-docs.sh` → `node tools/check_fast.js`. A stale offline manifest is a FAIL (never an auto-rewrite); rebuild it with `node tools/build_offline.js`. Look gates and tablet/playtest items are USER-RUN and cannot be self-approved.


## Level 1 completability work (LV-00)

- Zone boundaries are represented by `cfg.walls` and rendered as stone walls; gate openings span the full 10-unit passage. Bushes are dynamic solids: they block hero/enemies only until cut, after which their gem drops can be approached. Closed chests use `cfg.chest.radius` (0.8) and a 1.7-unit interaction range. The implementation and regression history are recorded under `resources/General_reviews/Little_adventure/Level1_Plan/`; the owner confirmed the completed game tested and accepted on 2026-12-22.
- Node regression entry point: `node tools/little_adventure_level_smoke.js`; existing logic smoke remains required. The Level 1 completion regression and BFS-bot work are recorded in archived task 470.


## Island expansion

- **Locations:** outdoor island, baker and tinker houses, cave entrance and depths, castle courtyard, great hall and tower. Each location has authored exits, spawn points and return points; the renderer swaps the visible room and moves the hero through the same interaction control.
- **Interior identity:** bakery uses an oven, bread table and blue-red-yellow ribbon clue; tinker house uses gears, a tool board and workshop bench; cave entrance has lanterns and blue crystals; cave depths show green-blue-red crystals with increasing height; courtyard has a fountain, planted corners and pennants; great hall has columns, a throne and sun-moon-star emblems; tower has a spiral stair, telescope and star chart.
- **Rewards:** 12 placed coins plus chest coin rewards; a visible Serbian coin total; item rewards include brass/royal keys and puzzle tokens/crystals. The brass key opens the deep cave passage; the royal key opens the castle great hall.
- **Chests:** five one-time chests; each awards a defined item or coin bundle and persists its open state.
- **Puzzles:** three word-free sequence puzzles (bakery cupcakes, cave crystals, castle sun/moon/stars). Each first demonstrates the answer as a short animated visual pattern, then offers the same large illustrated touch choices in a different order; icon slots show progress, a replay control repeats the pattern, and an incorrect choice gives a gentle cue before the demonstration restarts. Visible puzzle instructions are removed; Serbian Cyrillic labels remain available to screen readers. Puzzle IDs, answers, rewards and save schema are unchanged.
- **Enemies:** mossling, bat, stone guardian, scout, armoured guard and wisp. Their silhouettes and idle animations differ (hop/leaf sway, wing flap, slow rock, scout turn/scarf sway, shield/crest sway and spinning wisp halo). A successful wooden-sword hit triggers a short soft puff and permanently hides that enemy for the saved playthrough. This is a gentle game interaction, not a health/damage system: no blood, gore, hero damage or game-over.
- **Interaction:** the context button changes to «Уђи», «Изађи», «Отвори», «Откључај» or «Слагалица» based on the nearby authored target. Keyboard interaction uses E/Enter; Escape closes a puzzle panel.
- **Pure logic verification:** `node tools/little_adventure_expansion_logic_smoke.js`. Browser/rendering verification remains separate in `node tools/little_adventure_smoke.js`; real-device feel and visual approval are not implied by Node tests.


## Portrait tablet orientation

On portrait tablets (viewport width at least 520px), the Serbian rotate-device overlay sits above all game panels, including sequence puzzles. The puzzle remains paused beneath it until the device is rotated to landscape.


## Owner testing and acceptance — 2026-12-22

The owner explicitly confirmed that Little Adventure has been tested and is done. The owner acceptance gates for the island expansion and the quality plan are closed. This is recorded as owner-confirmed testing/acceptance; no particular device, participant, test duration or measured performance result is asserted because those details were not supplied. Automated evidence remains separately documented in the two Little Adventure progress ledgers. The extended Chromium/WebKit matrix was skipped by workflow configuration and is not described as passed.
