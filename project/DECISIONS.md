# Locked decisions

Do not re-open these without new evidence (a playtest or visual proof) **and** the user's approval. Text below is moved verbatim from the files named in each heading. Add new decisions as a dated one-liner with its source.

## Asset generation — reference selection (2026-10-25)

- For each new asset, select the most suitable visual references already in the project’s reference folder or approved WIP bundle; the bear and star are not mandatory defaults. Choose references for the subject’s shape, palette and rendering style, distinguish subject references from style references, and record the set in that candidate’s prompt/progress entry. (Source: user, 2026-10-25.)

## Product principles (from the project brief; confirmed by the user)

- Learning through play, never homework. Forgiving mechanics: no fail states, no lives, no coins or leaderboards.
- Large touch targets; immediate, gentle visual/audio feedback; understandable with little or no reading.
- No ads, tracking, analytics, in-app purchases or mandatory internet. All assets local. Smooth on modest Android tablets.
- All child-facing text in Serbian Cyrillic; all speech in Serbian.
- One cozy shared world (shell, header, navigation, touch feedback, motion language) without flattening each game's own identity.
- Native emoji animals are a settled choice; do not replace them without visual or playtest evidence. **Open question (2026-10-13):** `resources/General_reviews/Asset_Generation/` explores illustrated replacements. Confirm with the user before building anything.

## From HANDOVER_PROMPT.md

### Racing game decisions (ALL 10 CONFIRMED 2026-09-22)

The Мала тркачица (Little Racer) game is fully built (Stages 1–5, tasks 95–99) and committed. The 10 gameplay/design decisions below were made autonomously during the build and have now been **explicitly confirmed by the user as-is (2026-09-22)**. Do NOT re-open or re-litigate them. Only #8 is called out because it visibly changes the game on the user's own machine:

1. **Unlock progression = wins-based thresholds `[0, 2, 4, 7]`** — 3rd car of each driver unlocks after 4 finished races, 4th after 7. No coins/currency; kids earn cars by completing races. (Also drives the ARIA/🎉 "НОВО" unlock toast.)
2. **One picker** — a single 8-card combo grid (2 drivers × 4 cars): driver sprite + car emoji, selected = gold ring, locked = greyed 🔒 + "N победе" hint, no pick-through on locked.
3. **Car stats stay subtle** — only `accel` (0.95–1.15 speed-growth multiplier) added to the existing maxSpeed/steer; NO stats UI — differences are "feel" only, shown as name + emoji.
4. **Countdown words use existing MP3s** (`три`/`два`/`један`); `Крени!` uses TTS. No new audio assets.
5. **Engine hum is synthesized** Web Audio (twin sawtooth, pitch/gain follows speed); music restarts on replay (also fixed a pre-existing bug: music never resumed after a race).
6. **Pickup collect → 5 sparkle particles** in the world's finish color (gold default).
7. **Controls = tablet-first thumb zones** — two big round buttons (⬅/➡) inside full screen-half zones (left/right 50% width, top 26vmin → bottom); portrait tablets ≥520px get an "Окрени уређај водоравно 🌝" overlay.
8. **Reduced-motion caveat (watch this one):** the user's OS reports `prefers-reduced-motion: reduce` = ON (same reason task 83 was reverted). Consequence on the user's machine (`racing.js` `&& !REDUCED_MOTION`): the obstacle screen-shake AND the 2026-09-11 FOV/scale pulse + speed-line streaks are suppressed; `@media (prefers-reduced-motion: reduce)` also removes button-press and progress-fill transitions. Banking lean, hills, fog, shadows, skids/dust and the vignette still render (kept so the user can SEE the upgrade; discrete/gentle effects stay on). Slowdown + sound feedback always work. If the user wants any of the gated effects, it's a one-line change.
9. **Wins count only on a real finish** — quitting mid-race never counts (guarded by `finishRecorded`, reset in `restart()`).
10. **Locked cars announce via ARIA + 🎉 "НОВО: <car>" toast** when a threshold is crossed.

## From LEARNING_ROADMAP_REVIEW.md (2026-10-05; full reasoning in `project/reference/LEARNING_ROADMAP_REVIEW.md`)

**Tier C — do not build**

- A standalone colors app (item 2 — already covered).
- Math equations (item 7 — §41 forbids the ordering).
- Continents/countries (item 9 — §41 rejects the shape).
- A text/word-building app (item 5 — §41 warns it assumes literacy).

---

## From AGENTS.md (settled layouts, rejected scope, audio decisions)

- **Racing game decisions (autonomous build, task 99):** the 10-item gameplay/design decisions list lives at the top of `HANDOVER_PROMPT.md` ("First thing next session — Racing game decisions to cover") and in `PROJECT_TASKS.md` task 99. These are confirmed with the user BEFORE any racing polish/refactor — do not re-implement, re-litigate, or "improve" them first. Notable: unlock thresholds `[0,2,4,7]` wins (no currency); single 8-card combo picker; wins count only on real finish (`finishRecorded` guard); the user's OS reports `prefers-reduced-motion: reduce` = ON, so the obstacle screen-shake is suppressed on their machine (`racing.js:1036` `&& !REDUCED_MOTION`) — the ONLY user-facing behavior the a11y gate still changes after the task-83 revert, flagged for review.
- Do NOT rework settled layouts: coloring palette grid format, ref/coloring SVG sizes, grid stability (`scrollbar-gutter:stable`, no tile-pop reflow on tap).
- Do NOT reintroduce rejected/deferred scope: jigsaw puzzle pieces, memory difficulty levels, unlockable stickers, screen transitions.
- Memory games speak the animal name + play its sound ONLY on matched pairs — never on single or mismatched flips.
- Task 43 (alphabet audit) is DONE (2026-08-07, per user) — 25 consonant sound MP3s + 3 word swaps were regenerated and the user's listening pass confirmed no further changes. Do not regenerate TTS unless the user lists specific wrong files.

## Мачја шума (Cat Forest) — product rules (approved 2026-10-19)

- Port of the Secret Cat Forest idea as a toddler game: feed visiting emoji cats, collect gifts that grow a forest.
- Feeding UX clarification (user, 2026-11-30): the three fixed feeding positions are real bowls placed on the illustrated porch, not floating plates; their positions follow the landscape/portrait scene composition and cats settle at the bowls to eat.
- No currency, shop, XP, levels, locks, score, counters, timers, fail states, notifications or offline earnings.
- No visible text; Serbian Cyrillic speech and aria-labels only; painted art allowed (emoji-only rule lifted 2026-10-31, task 296 — global replacement approved); no new assets/libraries/network beyond the shared art pipeline.
- Day/night and rain are child-controlled toggles; they never affect rewards. Friends book shows met cats only (no counts/silhouettes).
- Tiny save (met cats + decorations) in one localStorage key, cleared by the existing parent reset. Drag-and-drop treats in addition to tap.
- Delivery (amends package D11, 2026-10-19): after each card/bundle is DONE and gates are green, the AI commits and pushes to `main` and verifies CI; never continue on red or dirty.
- Plan package: `resources/General_reviews/Cat_Forest/` (README.md, PROGRESS.md).

## OpenCode 2 upgrade (2026-10-19)

- The OpenCode CLI was upgraded `1.19.3 → 2.0.32` via `opencode upgrade --major --method npm`. Decision per user, guided by `https://opencode.ai/v2/docs/migrate-v1/`.
- Impact is confined to the assistant layer: `game/`, `tools/`, CI and `docs/` are plain Node and reference OpenCode nowhere, so nothing about our way of working (skill, agents, Plan/Build, provenance trailer, model id) was lost. Verified post-upgrade: `opencode.json` parses with no warnings; Playwright MCP `connected`; skill `validate-game-change` still loads; model `opencode/big-pickle` resolves; agents `build`/`plan` (primary) + `explore`/`general` (subagent) present.
- Config migrated to the **native V2 shape**: `mcp.playwright` → `mcp.servers.playwright` with `enabled: true` dropped (V2 uses the inverse `disabled`). `.opencode/package.json` + `package-lock.json` (unused `@opencode-ai/plugin@1.18.32`) were deleted — V1 plugin implementations do not run in V2, and we had no plugin.
- Do not re-add `tui.json` (V2 uses one global `~/.config/opencode/cli.json`; we had none). New V2 features (background subagents/shells, Code Mode) are noted but NOT adopted (YAGNI) — adopt only if a task needs them.

## Мачја шума (Cat Forest) — final decisions (delivered 2026-10-20, CF-00…CF-19)

- Built exactly to the approved package `resources/General_reviews/Cat_Forest/`; D1–D11 and R1–R14 stood with one amendment: D11 now has the AI commit+push each done card and verify CI (already recorded above).
- **Implementation shape (no new decisions, recorded for the next session):** one engine `game/games/cat_forest.js` + one page `game/pages/cat_forest.html`, data (`TREATS`/`CATS`/`GIFTS`) and every tunable (`CF`) inside the engine. No assets, no libraries, no network — CF-18 proved the offline inventory is exactly those two files.

## Cat Forest — village/fishing/gathering/workshop/diary expansion (2026-11-26, user approval)
User explicitly approved the following product-direction changes that expand beyond the original CF-21 base game, all under the project's non-negotiable rules (no currency, no timers, no fail states, Serbian Cyrillic text/speech only, offline-only):
1. Finite-but-generous fish gathered at pond, stored in illustrated basket without numeric counters — feeding consumes one fish when cat begins eating.
2. Wood resources gathered from woodland clearing, stored in illustrated basket/pile without numeric counters — used for crafting decorations.
3. Workshop crafting: child-friendly recipe system using wood + cat gifts as keepsake materials, instant craft (no timers), decorations placed at fixed anchors; replacing returns item to storage, nothing destroyed.
4. Expanded cat diary: discovered cats only, large portraits, Serbian Cyrillic names/facts per entry, optional icon-based favourite food/place indicators — no completion counters, percentages, silhouettes or unseen-cat placeholders.
5. Save-schema migration: new version v2 `catForestSave` with `resources`, `wood`, `keepsakes`, `crafted`, `placedDecorations`, `scene`, `settings` fields; existing v1 saves discarded on version bump; clean save starts on fresh install; version bump `A` (full overhaul) per project non-semver rule.

All changes preserve: no coins/gems/XP/levels/locks/score/counters/timers/fail states/offline earnings/notifications; no countdowns/time limits/failure/loss/pressure; no locked content/opaque progression gates; cats remain friendly/safe/non-threatening; core interactions remain possible with simple taps; original calm/low-pressure character survives; large forgiving touch targets; no essential instruction delivered only through sound; all child-facing text/speech Serbian Cyrillic.

Source: user 2026-11-26 explicit approval of all 5 expansion mechanics; save migration discards old states, version bump to next A-overhaul release.
- **Persistence (D4):** one key `catForestSave` = `{v:1, met:[ids], decor:[{e,s}]}`; cats on stage, plates, selection, clock and weather are transient by design. `parent.html`'s existing reset clears it.
- **Screenshots (D10):** `screenshot:false` is deliberate. `tools/visual-states.json` carries real `INIT`/`PLAY` states for `cat_forest`; the flag may flip to `true` **only after** the owner has reviewed and approved baselines (the flip is the owner's action; exact commands are in `PROGRESS.md`).
- **Accepted audit exception (CF-17, task 279):** the short-landscape audit prints one WARN, "no header text visible" — the page is deliberately wordless (TP §4, "no visible text at all"), so this WARN is correct-by-design and is not to be "fixed" by adding a heading. 0 FAIL.
- **Documented footguns (CF-19):** a screenshot/state hook must *poll to* a named phase — a cat is `sitting` only ~5350–6250 ms, so any fixed long `step(N)` captures an empty stage. New doc: `project/games/cat-forest.md`.


### Implementation resolution — task 467 (2026-11-28)

- The expanded village implementation writes **save schema v3**. The live pre-overhaul engine already used v2, so reusing v2 would collide with real deployed saves. Existing v2 saves migrate to v3; the older v1 base-game save is discarded as approved in the 2026-11-26 expansion decision.
- v2 migration preserves discovered cats and gathered fish/wood. Up to four existing decorations move to the four fixed garden anchors; any overflow moves to crafted storage. No saved decoration is destroyed.
- The diary is implemented as an overlay, not a fifth world scene. It shows discovered cats with visible Serbian Cyrillic names, facts and favourite-place/treat indicators; it does not show counters or hidden-cat placeholders.
- Four original local SVG scene illustrations are used for village, pond, woodland and workshop. They are offline assets and are styled to the approved warm palette, layered composition and paper/wash finish. They are implementation assets, not a replacement for the approved prototype references; visual acceptance remains subject to the task 467 screenshot review.
- No change to the approved product constraints: no currency, timers, fail states, locks, pressure, ads, purchases or network dependency.

## Production assets — decisions (2026-10-31, task 296)

- **Python in dev toolchain:** kept. cutout.py runs on Python 3.14 with pillow/numpy/scipy/scikit-image/rembg/onnxruntime (dev-time only; nothing ships in the app). A Node port would lose the ML shadow guide.
- **Production format:** WebP lossy q85, alpha q100, 512x512 (27.5 KB mean, 3.6 MB for 131 assets, PSNR 42.7 dB median). Android transparent WebP since API 18. Hard limit 60 KB/file.
- **Cat Forest:** painted art now allowed (emoji-only rule lifted; see line 58 edit above).
- **Tablet target:** 13.4" panel. 512 px covers within a 1.1x enlargement; no change needed.
- **Draft map merges:** confirmed - celebration merges celebration/star/sparkle glyphs; comet merges comet/shooting-star.
- **Pending visual-review rows (butterfly, soap, acorn, sunflower, mushroom):** approved as-is; ship through the cutout pipeline without regeneration.

## Emoji-to-asset migration complete (2026-11-01, task 324/325, 3.0.0)
- All registered glyphs now paint the illustrated WebP via game/shared/art.js (url/html/fill/fillAttr/image/draw), with emoji as the universal fallback. Registered-glyph coverage is a hard-fail guard in tools/validate_pages.js (registry/metadata stage).
- Exceptions (hub/nav tile icons, shell chrome, composite sentence/HUD text, hidden legacy nodes, data fields, unregistered glyphs) are documented in project/reference/emoji-audit.md; hub/nav migration parked as task 328 pending user decision.
- Version 3.0.0 (B bump = major release) ships the migration.

## Repo/git layout on this device (2026-11-03, tasks 354/357)

- **The git dir lives outside the synced tree.** The device's file-sync layer turns git pack files written under `/public`
  into `EPERM` stubs and litters `.git/objects` with `.l2s.tmp_*` copies, which makes git report `fatal: bad object HEAD` and
  hang `commit`/`show`/`write-tree`. `/public/Games-for-kids/.git` is therefore a one-line `gitdir:` pointer into a
  `git-store*` directory under `/data/data/com.foxdebug.acodefree/cache/opencode/`, which holds the real git directory
  (`core.worktree` is set to `/public/Games-for-kids`). The worktree stays where it always was.
- **The clone is full, not partial.** 9 140 objects in 1 pack (~323 MB), 631 commits, blobs included, so `log`/`show`/`diff`
  never trigger a lazy fetch. The earlier blob-less partial clone was the reason local commits hung. The repo was wiped and
  rebuilt from this clone on 2026-11-03 (task 357) after the bundle untracking landed.
- **The 195 MB asset WIP bundle is no longer tracked** (task 355: removed from the index and added to `.gitignore`), so it
  never enters the checkout and no sparse-checkout rule is needed. Its blobs remain in history.
- **Never "repair" this by moving or copying the git dir back under `/public`**, and **never delete the `.l2s.tmp_*` files
  inside the git dir** — they share the inode with `pack-*.pack`, so deleting them destroys the live pack. Move the git dir
  outside first; if the pack is already damaged, recreate a fresh full clone in the non-synced location (procedure in
  `project/lessons/security.md`).

## Art asset layout: glyphs vs scenes (2026-11-04, task 360)

- **game/assets/art/ holds glyph cut-outs only** (512x512, real alpha WebP, one file per registry stem). The new
  `tools/check_art.js` gate enforces format, size, alpha and a registry consumer there, so anything opaque in that
  folder is a bug by definition.
- **Full-bleed scene art lives in `game/assets/scenes/`** and is exempt from the alpha/size/registry rules: a painted
  background is legitimately opaque and its consumer is code (paint() in the game), not a glyph mapping. This is why the
  classroom `sun/sunrise/sunset` scenes stay opaque as scenes while the classroom *tile* needs a transparent cut-out.

## Accepted emoji (no painted art) — task 362 (2026-11-04)

The following child-facing glyphs keep their emoji rendering by explicit decision (no art generated):
- \u{1F300} (space decor), \u{1F30C} (space/racing night world), \u2603\uFE0F (racing snow world), \u2764\uFE0F (cat-forest match effect), \u{1F609} (candy) -
  these read as symbols/effects or are used at tiny sizes where a painted cut-out would not improve clarity.
- Audio/UI glyphs and parent-page controls plus the documented exclusions (\u2B1B \u{1F4D6} \u2716\uFE0F) remain emoji by design.

## Little Explorer Gate 2 — approval batches (2026-11-08, task 432)

- **Batch 1 (terrain) — approved:** the project owner approved all 18 READY FOR REVIEW terrain candidates (`REVIEW/BATCH_1_01_TERRAIN_TILES.md`), blanket, no conditions, via OpenCode session on 2026-11-08.
- **Batch 2 (platforms) — approved:** the project owner approved all 11 candidates (`REVIEW/BATCH_2_02_PLATFORMS.md`), blanket, no conditions, same session/date. Approval covers the art only — bridges/crate/spring have no approved runtime consumer yet (Gate 3 decides mapping).
- **Batch 3 (pipes) — mixed disposition:** approved `pipe-green` (03) and `pipe-ice` (06); rejected `pipe-barrel` (04) because it "does not follow the pipe style nor the expected pipe look and design" (art may return only as non-pipe decor, separately approved); `pipe-stone` (01), `pipe-vine` (02), `pipe-sandstone` (05), `pipe-mushroom` (07), `pipe-terracotta` (08) were NEEDS WORK — the owner requires the side opening removed so each pipe has the hole on top only (superseded: all 5 regenerated and approved under Option C below; batch closed 2026-11-09 with 7 approved / 1 rejected / 0 needs work). Originals backed up in `%TEMP%\opencode\pipes_orig_backup\`.
- **Option C targeted regeneration (2026-11-08/09):** after both image-edit model paths failed (default access-disabled; OpenAI key invalid), the owner chose Cloudflare generation restricted to the 5 affected pipe candidates, one candidate at a time, each output shown for approval before the next. `pipe-stone` (01) was regenerated first from `prompts/pipe-candidate-01-stone.md` (original as subject ref, flux-2-klein-4b, ~120 neurons), cut out to a 512×512 alpha PNG, and **approved by the owner** ("looks good i approve it"); the crop in `03_PIPES_AND_ENTRANCES/` now holds the approved regenerated version (original SHA256-verified in backup before overwrite). `pipe-vine` (02) took 3 attempts (attempts 1–2 kept an opening in the body; attempt 3 flipped references — approved pipe 01 as structural subject, vine re-skin described in the brief — and passed; a detached artist-signature component, 367 px, was removed deterministically with connected-component analysis at 0 neurons, and the owner accepted the small yellow star painted on the body); **approved 2026-11-09**, same replace-and-record procedure. `pipe-sandstone` (05) passed §7 on attempt 1 with the same flipped-reference method (brief `prompts/pipe-candidate-05-sandstone.md`, explicit bans on painted symbols/signatures); the owner approved it ("pipe05 approved") and its detached signature-zone fragments, 122 px across 17 components, were removed deterministically per the standing option-1 choice before recording — **approved 2026-11-09**. `pipe-mushroom` (07) also passed §7 on attempt 1 with the same flipped-reference method (brief `prompts/pipe-candidate-07-mushroom.md`); its component report was clean — no signature — and the owner approved it directly ("pipe07 approved") — **approved 2026-11-09**. `pipe-terracotta` (08) was the fifth and last, also passing §7 on attempt 1 (brief `prompts/pipe-candidate-08-terracotta.md`, clean component report), **approved 2026-11-09** ("pipe08 approved") — **batch 3 Option C regeneration complete: all 5 NEEDS WORK pipes (01/02/05/07/08) regenerated and approved, 04 rejected, 03/06 approved as-is**. Item-level authorization only — it does not waive the pending Gate 1 style-addendum acceptance. Regenerated versions are new art versions: approval covers the exact output image (guide §9).
- **Excluded and still unapproved:** the 3 NEEDS WORK crops (merged strip `terrain_tiles_candidate_01`, edge contamination `04`, detached fragment `11`) — they need pixel-level recrop before they can re-enter an approval batch.
- **Batch 4 (enemies and walkers) — final 2026-11-09 (16 approved / 0 needs work / 1 rejected):** the owner reviewed `REVIEW/BATCH_4_04_ENEMIES_AND_WALKERS.md` per candidate — **12 approved** with no conditions (02 oni, 03 snake, 04 piranha, 05 mole, 06 bee, 07 hedgehog, 08 worm, 09 spider, 11 penguin, 12 crab, 13 seal, 14 bat; "rest are approved"); header label 01 **rejected** (Gate 1 false positive).
- **Option C extended to batch 4 (owner, 2026-11-09, "regenerate with cloudflare all 4"):** the owner re-opened 4 rows for Cloudflare regeneration with his per-item feedback — 10 snowman (one arm / snow pile / frog-head contamination), 15 frog (eyes incorrect, leaves around it — re-opened from REJECTED), 16 snail (head too small, no antennas — re-opened from REJECTED), 17 ladybug (eyes drawn on the shell). Text-only briefs (no subject ref, so defects can't be copied as structure; style refs bear+star), flux-2-klein-4b, ~115 neurons per run. **Round 1:** all four defects fixed, but the owner additionally required a **strict SIDE VIEW** pose for the walkers/jumpers (they move left/right; sprites get flipped at runtime); **snail approved as-is** ("snail is good") since it needed no reposing. **Round 2 (side-view briefs):** snowman, frog and ladybug regenerated and **approved together** ("now all looks good approved"). White-body cutout risk on the snowman (white snow keyed out as paper) handled with tight `--tol 7` + grain-speck component drop; all four finals are 512×512 alpha PNGs, 1 component each, `asset_qa.js` pass; originals SHA256-verified in `%TEMP%\opencode\enemies_orig_backup\` before overwrite. Gate 1's no-runtime-consumer notes on 15/16 still stand for Gate 3 mapping; approving regenerated 10 does NOT authorize replacing approved reused `snowman.webp` (separate Gate 3 decision).
- **Batch 5 (goals and structures) — final 2026-11-09 (4 approved / 0 needs work / 1 rejected):** owner reviewed `REVIEW/BATCH_5_06_GOALS_AND_STRUCTURES.md` — "all 4 goals are good, i approve them, only the candidates 02,03,04 need to point to the left (just a simple flip will do it)". `goal-mine` (02), `goal-cave` (03), `goal-house` (04) were mirrored horizontally (deterministic flip via `tools/.cache/flip_goals.ps1`, pixel-exact mirror verified by hash-comparing against a mirrored copy of the SHA256-backed-up original; originals in `%TEMP%\opencode\goals_orig_backup\`; QA pass in place) and approved as flipped; `goal-torii` (05) approved unchanged; header label 01 rejected (Gate 1 false positive). `goal-house` remains an alternate to approved+reused `house.webp` — no replacement without a separate decision.
- **Batch 6 (hazards and effects) — final 2026-11-09 (10 approved / 0 needs work / 2 rejected):** owner replied "i agree with your notes and approve the batch 6" — the per-candidate §6 notes were presented as the conditions and are accepted item by item (02 ice-crystal, 03 flame optional lava accent, 04 barrel art-only, 05 spiked-ball, 06 spikes = closest spike-pit match and leading Gate 3 overlay candidate, 07 thorn-vine, 08 tornado, 09 rock, 11 cloud, 12 rock-pile). **Art-only approval:** no consumer mapped, pit hazards stay procedural (`drawPitHazards()` `kitty-standalone.js:1545`), collision untouched; any glyph overlay is a Gate 3 decision. 01 header label + 10 spring-platform duplicate rejected. Batch doc `REVIEW/BATCH_6_08_HAZARDS_AND_EFFECTS.md` (fam config added to `tools/.cache/gen_batch.js`).
- **Batch 7 (decorations and nature) — final 2026-11-09 (15 approved / 0 needs work / 1 rejected):** owner replied "ok all decors are good, it is fine to have diferent variants of similar thing it will give a nicer look to the sceens a bit of diversity, i approve all it just some items have a bit of leftowers in their catouts so that needs to be cleaned". **Condition executed same day:** leftover neighbor bits removed deterministically (drop all non-main connected components on 14 files; 07/08/11 fused fragments via guarded region erase; originals SHA256-backed in `%TEMP%\opencode\decor_orig_backup\`; verified all 15 = 1 component, corner alpha ≤3, art intact). **Variant set per owner:** near-duplicate bushes 03/04/07/08/09/10 are kept intentionally for screen diversity — do not thin without a new decision. **Art-only approval:** `drawDecor()` `kitty-standalone.js:1501` is particle-only, no static-prop consumer; placement/mapping is Gate 3 (hints: pine→winter/northpole, lantern→japan, fence/signpost→spring/village, mushroom→cave, stump→autumn); cross-family checks 05 vs hazards `object-rock` and 15 vs `platform-rock` deferred to Gate 3. 01 header label rejected. Batch doc `REVIEW/BATCH_7_07_DECORATIONS_AND_NATURE.md`.
- Evidence recorded per row in `REVIEW/TABLE_OF_CONTENT.csv` (`approval_evidence`) and in the batch doc section 7. Approval covers the exact crop versions only; any material alteration requires re-approval (guide section 9).
- Approval does **not** waive the still-pending Gate 1 acceptance of `EXPLORER_STYLE_ADDENDUM.md` / `EXPLORER_TECHNICAL_CONTRACT.md` / `EXPLORER_PALETTES.md`, and authorizes no `game/` changes until Gate 3 technical QA passes.
- Backgrounds stay excluded from approval batches entirely (reference-only crops; runtime scenes already exist).
- **Batch 8 (collectibles and items) — final 2026-11-09 (10 approved / 0 needs work / 5 rejected):** owner replied "all look good i approve them" — all 10 READY candidates APPROVED as art only. **Alternates rule enforced:** 03 gift/04 star/05 heart/07 daisy/10 strawberry/11 tulip are alternates to already-approved reused art — approving them does NOT authorize replacement without a separate explicit decision (guide 4.1). 06 coin: art-only, coins render the world glyph emoji (`kitty-standalone.js:1749`) — using this coin changes per-world collectible identity. 02 submarine: strongest consumer in family (water-world goal type drawn procedurally at `:2571`), replacement decided at Gate 3. 08 purple flower: no consumer — decor accent only if explicitly approved at Gate 3. Rejected: 01 header label; 12 potion, 13 treasure-chest, 14 key, 15 music-notes — valid art but no Explorer consumer (out of scope, same rule as enemies frog/snail). Batch doc `REVIEW/BATCH_8_05_COLLECTIBLES_AND_ITEMS.md`.

- **Gate 3 background integration (task 433) — complete 2026-11-09:** all 11 world backgrounds regenerated via Cloudflare flux-2-klein-4b into resources/.../09_BACKGROUND_SCENES/background_scene_<world>_new.png, then QA-verified (2048x592, opaque PNG, cornerA=255x4, no alpha issues) and integrated into game/assets/scenes/scene-<world>.png replacing all 11 existing scenes (spring, summer, autumn, winter-explorer, underground, cave, water, savanna, japan, northpole, egypt). Originals SHA256-backed to %TEMP%/opencode/scenes_backup_before_gate3/. Requirements: no bear/star IN backgrounds (style references only), seamless horizontal tiling for cameraX scrolling, sky-dominant composition, no baked ground line/platforms/hazards/enemies/collectibles, bottom halves with visible depth (no flat empty regions). Existing background candidates used as style references via --ref-files. Gate 1 style-addendum/palettes/technical-contract accepted before generation. ~4,355 of 10,000 neurons used today.

- **Gate 4 pilot integration (task 434) — complete 2026-11-09:** terrain-spring-top + pipe-spring generated via Cloudflare flux-2-klein-4b (1024x1024 opaque PNG, star reference), cut out to 512x512 real-alpha WebP via asset_cutout.js (terrain-spring-top.webp 15 KB, pipe-spring.webp 6 KB, both ≤60 KB), added to art-registry.js (emoji 🝃 -> terrain-spring-top, emoji 🚰 -> pipe-spring), integrated into kitty-standalone.js draw() — spring static platforms use Art.draw with fillRect fallback, spring pipes use Art.draw with fillRect fallback. Non-spring worlds unchanged. Original raw PNGs in resources/.../09_BACKGROUND_SCENES/. ~4,592 of 10,000 neurons used today.

## Explorer paper UI kit + painted pits (2026-11-17, task 458)

- **Kit is surfaces-only.** Painted paper is applied as a *surface* through shared CSS (`game/styles/components.css`, tokens in `design-tokens.css`); every icon, arrow and letter stays crisp DOM/SVG (`STYLE_BIBLE.md` §12/§17). Rejected alternative: AI-generated UI plates per control. Consequence: zero new UI binaries (grain is an inline SVG-noise data URI), and the kit is reusable by other games unchanged.
- **Worlds menu = 11 cards with per-world thumbnails.** Each card shows a 400×116 PNG thumbnail of that world's own approved scene (`game/assets/ui/world-thumbs/`, 11 files, 729 KiB) plus the Serbian name as DOM text. Thumbnails are downscales of approved scenes, so no new generation and no scene edit. Rejected alternative: loading the 32 MB source scenes into the picker.
- **Pit interiors are painted strips for water, lava and spikes.** `pit-{water,lava,spikes}.webp` (800×200 WebP q82, 9–25 KB) in `game/assets/ui/pits/` supply the *body paint only*; the flat gradient/fillRect stays the load fallback, and ripple/bubble/fish animation stays procedural. Hazard-to-world mapping and collision are unchanged. Strips are 4:1 like a real pit (300–500 × 100 px) and are **tiled at native scale**, never stretched. `pit-lava` is derived from the water strip by a deterministic molten-ramp remap. The spike strip (task 461) is a near-black field with painted spikes and no depth shading (so the painted spikes stay visible); the dark trench + crisp procedural triangles remain the fallback while it loads. Water/lava crops are hue-guarded.
- **Spike pits re-added as a painted strip (task 461, supersedes the task 460 "no art" decision).** The v4 painting (near-black field, painted spikes, no bear) cropped cleanly (dark edges, 1844 light px in-game). The procedural triangles are dropped when the strip loads, so the painted spikes are the hazard signal; they remain the fallback if the strip has not decoded.
- **Pit crops are hue-guarded, not just paper-guarded (follow-up decision).** The first crop rejected only near-white paper, so the painting's warm cream margin (223,210,185) survived into the strip and showed as a stripe at the pit edge. The crop tool now classifies by hue (aqua for water, red-dominant for lava, dark low-saturation for stone) and **fails loudly** instead of writing a strip whose edge columns are not hazard paint.
- **Lava is derived from the water strip, not generated (follow-up decision).** Three Cloudflare attempts all framed the square with a cream/pale band (crop guard rejected each; v5's molten core was only 112 px wide). The brushwork a pit needs is already in the accepted water strip, so `pit-lava.webp` is a deterministic luminance→molten-ramp remap plus a depth factor (`tools/.cache/pit_derive_lava.js`). No further generation was spent; the derivation is reproducible from a committed asset.
- **Ground-cap float fix = measure, don't re-art.** `solidTop` (first tile row with ≥50% of the centre 60% of columns at alpha ≥128) drives the `tileStem()` source crop, so painted haze above the cap is never drawn; goals and pipes still anchor to `box.y`. Approved art is untouched.
- **Unified goal:** the Spring-only `goal-house` exception is removed; all four seasons draw `goal-house`.
- **Deferred (per user):** converting the 11 background scenes to WebP (measured 2–8% of PNG size) and devicePixelRatio canvas scaling. Both are size/perf work, not visual fixes, and change no pixels today.

## Ocean pilot decisions (2026-11-20, user)

- Scene format: **WebP** (proven decode via tools/check_art.js ffmpeg check). Pilot scene scene-ocean-reef.webp (2048x592) generated and wired.
- Decor: **separate parallax sprites** (not folded into scene). Engine config decorSprites reserved for later; decor still procedural until sprites land.
- Control buttons: **unified to paper** (ps-btn--paper) across ocean/dino/space/driving.
- Spike pits (Explorer): **switch to plain stone/ice spikes** � art swap deferred (needs generation + QA).
- Shared helper extraction from kitty-standalone.js into game/shared/scene-tiles.js: **approved and done** (stemBox, tileStem, drawGoalArt, drawSceneCover). kitty_smoke 52/52 green.
- Art reorg tasks 438-443: **retired for now** (revisit later).

## little_adventure (2026-11-23) � product rules

- 3D low-poly adventure `little_adventure` (working title �???? ????????�), ages ~4�6, fixed camera, floating joystick + sword + shield buttons, `toddler:false`.
- Characters/world are code-built three.js primitives; no 2D sprites, no emoji in the scene, no image/audio assets, no new libraries.
- The hero cannot be hurt; sword hits turn grumpy creatures friendly; keys/gems are puzzle items � no score, counters, coins, timers, health, lives or fail states.
- Pure logic in `little_adventure-logic.js` (Node-testable); rendering only reads state.
- Hub tile hidden until the user approves shipping (G4). Plan: `resources/General_reviews/little_adventure/`.

## Little Adventure quality plan (2026-11-26, task 453)

- **QG1 approved** by the user ("A approve", 2026-11-26). QG2–QG7 / per-card look gates are **pre-approved as decisions** by the user's 2026-11-26 instruction to continue through all remaining tasks, but a gate decision is NOT the same as a completed visual review: screenshots/artifacts must exist and VL/user look sign-off stays UNVERIFIED until the user actually reviews. Do not self-approve.
- **Q-14 particles:** two tier-sized fixed pools (normal + additive), total alive cap = `partCount`; event FX never `push()` new particle objects.
- **Q-16 persistence:** mute uses its own `little_adventureSound` key and drag-hint-seen uses `little_adventureDragHintSeen`, separate from `little_adventureSave`.
- **Q-17 loading indicator:** start overlay shows Cyrillic "Учитавање..." and is hidden by the renderer once the scene is ready (S10 smoke check).
- **Q-04 material ceiling deviation (accepted, perf-driven):** card's literal "<=40 material instances" is unreachable with the approved palette (53 cached variants / ~101 unique scene materials). Enforced ceiling is shader programs <=40 (13 measured). Recorded here and in `PROGRESS.md`; no art change.
- **Owner acceptance closeout (2026-12-22):** the owner confirmed Little Adventure testing and completion. The previously listed Little Adventure tablet, visual, audio, readability, performance and Q-24/QG7/QG6 acceptance gates are closed by that confirmation. The separate Cat Forest CF-22 real-tablet play-test (task 454) remains outside Little Adventure and is not closed by this decision.
- **Q-23 version bump (2026-11-26, user chose minor):** `game/manifest.json` bumped 3.0.25 → **3.0.26** (C = minor features/fixes under the non-semver rule). B reserved for a major feature drop; A only for a full overhaul. Do not reinterpret the numbering as semver.
- **Q-24 backlog policy:** config/data first, then small code; every change logged with its playtest observation; decisions needing a new choice go to `05` §3, not into code.

## Little Adventure Level 1 expansion (2026-11-30)

- The user's Level 1 notes and uploaded plan authorize the side-to-side sword, larger right-edge sword control, enemy puff/disappear behaviour, and a fully completable expanded first level. The earlier friendly-follower enemy rule is retired. Keep save schema v1 backward compatible; no score, counters, damage, fail states or child-facing text outside Serbian Cyrillic. Visual review artifacts and owner approval are still required at the plan's look gates. (Source: user, 2026-11-26/28 and 2026-11-30.)

## little_adventure island expansion (2026-12-03)

- Owner-approved scope: add a village with enterable houses, cave network, playable castle interiors, collectible coins with a visible total, keys, item-bearing treasure chests, multiple puzzles, and varied enemies.
- Defeated enemies puff/disappear and remain absent for the saved playthrough; retain no hero damage, health, lives, blood/gore or game-over.
- Existing v1 saves must continue loading through validated backward-compatible migration.
- Work is authorized on `feature/little-adventure-island-expansion`; push incremental commits to GitHub and open one PR only after the whole expansion is complete.
- Plan and progress ledger: `resources/General_reviews/Little_adventure/` (EX-00 … EX-05).


- The 2026-12-03 island expansion decisions D16–D21 explicitly supersede the 2026-11-23 v1 limits on coins/counters, linear one-island scope and friendly-creature-only outcomes. The hero still cannot be hurt; defeated creatures use gentle puff/disappear feedback, and existing v1 saves must remain loadable.
- 2026-12-03 — Little Adventure expansion puzzles are word-free for young children: show a short visual sequence, then matching large illustrated choices; use icons for progress/replay and non-punitive retry. Keep Serbian Cyrillic accessible labels for assistive technology; preserve puzzle IDs, answers, rewards and save compatibility. (Owner approval in project chat.)


## Башта боја follow-up — 2026-12-21 (PR #38, task 490)

- Owner-approved follow-up keeps the 16-stage, four-chapter sorting contract and adds five visibly distinct vessel silhouettes (flower, amphora, bulb, crystal and lantern), stronger lift/tilt/curved-pour choreography, and a receiving-vessel reaction.
- Signature flourish: completing a colour vase grows a flower crown and sends a glowing firefly toward a legal next destination as a non-automatic visual nudge. It never performs a move or changes puzzle rules; reduced-motion preferences are respected.
- The feature is merged in PR #38 as app version 4.0.13. Automated CI run 50755628761 passed Fast, Water Sort logic/browser smoke, four-viewport visual review, screenshot writeback and Release QA. The extended Chromium/WebKit matrix was skipped. Physical Android-tablet and real-child playtesting remain owner-run checks.

## Little Adventure completion and owner acceptance (2026-12-22)

- The owner explicitly confirmed that Little Adventure has been tested and is done. Close the remaining owner acceptance gates for the quality plan (task 453 / QG2–QG7 / Q-24) and island expansion (tasks 478–483). Record this as owner-confirmed testing and acceptance; do not infer the exact device, participant, session details or performance measurements. Existing automated CI and screenshot evidence remains as originally recorded, and the extended Chromium/WebKit matrix remains a workflow skip, not a pass. (Source: owner confirmation in project conversation, 2026-12-22.)


## Мачја шума — cozy-life expansion (2026-12-22)

- The owner explicitly approved a broad Cat Forest quality expansion: timing-based rod fishing; friendly three-swing axe chopping; fish bucket and chopped-wood pile; meaningful home furniture crafted from existing wood/keepsakes; an enterable furnished house with met cats inside; activity-specific sound effects and gentle background music. (Source: owner request, 2026-12-22.)
- This approval supersedes the earlier Cat Forest art-direction prohibition on an axe/cutting action only for a soft, cartoon-safe chopping interaction. No harm, injury, danger, punishment or frightening effects. All existing child-first constraints remain: offline/local, Serbian Cyrillic, no currency/counters/timers/fail states/pressure, forgiving controls, reduced-motion support and save compatibility.
- Home furniture must have a real play purpose (rest/play/climb/watch/display/light) and remain reversible: removing/replacing returns it to storage. Existing catForestSave v3 remains readable; additive home state is separately validated and reset with Cat Forest.
- Audio is local synthesized Web Audio using existing shared buses. Music starts only after the first gesture and can be muted; no new runtime dependency or remote media.

- Release packaging for task 493: bump the PWA app version from 4.0.13 to 4.0.14 so the service-worker registration URL changes and installed/offline users receive the new Cat Forest runtime and assets. game/manifest.json is the single source of truth; docs/manifest.json and README release badge are synchronized. (2026-12-22.)

## Cat Forest quality rebuild — implementation decisions (2026-12-23)

- Home furniture uses predictable, visible wood-only recipe costs. Existing garden-decoration recipes retain their separate wood + keepsake requirements; keepsakes are not a random gate for home furnishing.
- Fishing uses a bite → hook-set → three paced reel pulls → catch loop. Too-fast repeats are ignored; a long pause restarts reel progress without losing a hooked fish. Missing the bite is harmless.
- Home cats use the matching local full-body cat art at readable scale, with gentle idle/walk/play motion and five orientation-specific furniture anchors. Placed furniture provides the cat activity rather than acting as decoration only.
- The pond storage visual is a fish bucket with visible catches; woodland storage is a chopped-log pile. Parent reset clears transient reel state and visuals.
- The extended Chromium/WebKit matrix is enabled for the Cat Forest quality PR and scoped to `/pages/cat_forest.html` across the five project viewports. Screenshot capture is not treated as human visual approval; physical tablet and child playtesting remain separate owner acceptance gates.

## Little Explorer WebP scenes, DPR canvas, art verification, docs and CI (2026-12-24, task 495, release 4.0.18)

- Owner approved proposal 1 (Explorer WebP scenes + devicePixelRatio), proposal 3 (finish Little Explorer art conversion) and the smaller follow-ups: 11 missing game guides, the 15 short-landscape WARN adjudication, and enabling the extended browser matrix. All work went to branch `feature/explorer-webp-dpr-art-docs`; the PR is merged to main only after green CI. (Source: owner instruction, 2026-12-24.)
- Explorer scene backgrounds are delivered as WebP (q85): the 11 PNGs (12,836,329 B) became WebP (410,902 B). `kitty-standalone.js` `loadWorld()` and `animal_puzzle.js` (the only other scene user, savanna) load `.webp`.
- The canvas scales for `devicePixelRatio` capped at 2: the backing store is CSS size × dpr and the 2D context is pre-scaled; `viewW`/`viewH` are logical CSS-pixel globals. This replaces the earlier 1:1 trade-off in `little-explorer.md`; physical Android-tablet performance remains an owner-run check.
- Full art rollout is accepted as integrated: rejected `pipe-04` (barrel) is deleted, autumn pipes use `pipe-02`, and 5 enemy sprites over 60 KB (bat, mole, mouse, oni, piranha) were re-encoded to q80 (all <60 KB, 512×512 alpha).
- Short-landscape WARN adjudication at 844×390: the 5 real header-budget overflows (hub, animal_counting, compare, sorting, maze) were fixed in CSS; the 10 stage-led wordless screens (animals, phonics, shapes, matching_game, driving, ocean, dino, space, fastcat, cat_forest) are accepted as wordless by design in `tools/short_landscape_audit.js`. Result: 0 FAIL, 0 WARN across 30 surfaces.
- The extended Chromium/WebKit matrix now runs on every same-repository pull request (manual dispatch and weekly schedule stay). On PRs the workflow selects changed `game/pages/*.html` files; changes to shared/style/data/game code or non-PR runs cover the full page inventory. `tools/validate_workflow.js` was updated to assert this contract.
- Release packaging: app version 4.0.17 → **4.0.18** in `game/manifest.json`, `docs/manifest.json` and the README badge. Offline manifests and the docs mirror are synchronized.

## All-games production polish — Dino pilot (2026-12-24, task 496)

- Owner approved polishing every game in one pull request, using the existing Cloudflare art pipeline for missing art, with Dino raised to Little Explorer quality. (Source: owner instruction, 2026-12-24.)
- Dino art: 10 generated 2048×592 WebP scenes (`scene-dino-*`), 4 generated 512×512 alpha terrain caps (`terrain-dino-jungle/volcano/swamp/island`), 1 painted enemy (`enemy-raptor`) and 1 painted goal (`goal-temple`); other biomes reuse approved Explorer terrain and pipes. Collectibles use the shared art registry.
- Shared adventure engine now supports painted ground, pipe, enemy and gate art and capped `devicePixelRatio` canvas scaling (max 2, logical CSS-pixel dimensions). This applies to Dino, Ocean, Space and Driving without changing their gameplay.

## All-games production polish — completed pass (2026-12-24, task 496, release 4.0.19)

- Shared learning backdrop: one local SVG garden horizon (`game/assets/ui/learning-garden.svg`) applied through the opt-in `body.playroom` rule in `components.css` (hub-matched soft gradients + hills + corner sprigs). Pages with their own full scenes (Water Sort, Cat Forest, Explorer, Dino, Ocean, Driving, Space, Fastcat, Little Adventure) do not opt in.
- Layout polish on the thinner learning pages: Animal Counting's card is compact with bigger tiles; Compare and Spatial have larger tablet/desktop stages; Maze's board is larger on tablet/desktop with the short-landscape cap kept.
- Space got ten generated painted world scenes (`scene-space-*.webp`, 2048×592 WebP q85) wired through the shared adventure scene layer.
- Fastcat reuses the approved `scene-dino-*.webp` panoramas for its nine non-ceiling levels; the cave keeps its rock ceiling.
- Parent surface got the hub-matched soft gradient and a small title divider; its logic is unchanged. All other learning/creative/arcade games were audited and kept as-is when already solid.
- Learning-route text stays Serbian Cyrillic; no new runtime dependency or library was added.
