# Petra's World — Emoticon Replacement Inventory

**Status:** Source-audit draft v0.4 — literal emoji scan completed across the canonical `game/` JavaScript modules, page HTML, shared modules, CSS, manifests, and runtime configs (excluding the third-party minified Three.js bundle). Candidate rows have been expanded and duplicate asset IDs have been consolidated. This is a source-backed inventory draft, not yet approved for generation: semantic use-site verification and a final review of dynamic rendering remain.  
**Scope:** Replace existing emoji/emoticon pictographs used as game artwork. Do not redesign games or replace proper illustrations, character sprites, 3D models, CSS/SVG controls, or ordinary text.

## Fixed reference images

- **Bear:** exact user-supplied seated honey-brown bear image.
- **Star:** exact user-supplied plain golden-yellow five-point star image.
- These are style references, not a license to replace them with a different bear/star. Store reference files under `resources/General_reviews/Asset_Generation/references/` when available.

## Scope constraints

- Explorer: preserve existing explorer character sprites/animation frames; inventory only emoticons used as other game objects/effects.
- Kitty: preserve existing Kitty character sprites/animation frames; inventory only emoticons used as other game objects/effects.
- 3D Racing: preserve 3D models, geometry, environment, lighting, and rendering. Replace only emoji glyphs used as visuals in HTML/UI or game feedback. Do not turn 3D game objects into flat image assets unless source inspection proves the object itself is an emoji.
- Other games: include only emoji/pictographs actually used as game visuals, prompts, rewards, or decoration.
- Standard controls (back, arrows, sound, retry, play/pause, close) should remain or become consistent SVG/CSS icons, not watercolor illustrations.
- Reuse one approved asset across games whenever the same object has the same meaning.
- `docs/` duplicates and test-only references are not separate runtime uses. Canonical runtime scope is `game/`.
- Do not generate anything until inventory rows are verified and approved.

## Source-confirmed candidate inventory

The rows below are based on actual glyphs/emoji fields found in current `game/` source. The same concept is consolidated where practical. **“Review” means the user must decide whether to replace it with a storybook image, retain it as an icon, or remove it.** This is not a request to generate every row.

| ID | Current glyph / visual | Confirmed source location(s) | Current purpose | Proposed treatment | Status  | Existing WIP asset file/location | Production-ready asset file/location |
|---|---|---|---|---|---|---|---|
| animal-dog | 🐶 | `game/games/animals.js`, `animal_counting.js`, `candy.js`, `spatial.js`, `sorting.js` | Animal flashcard/counting, candy game's animal set, spatial scene, sorting item | One shared simple dog PNG for all object/animal-card uses | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/dog.png` | Painted watercolor finish pass, regenerated + user-approved 2026-10-30 (task 294) |
| animal-cat | 🐱 | `game/games/animals.js`, `animal_counting.js`, `sorting.js` | Animal flashcard/counting and sorting item | One shared simple cat PNG | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/cat.png` | Painted watercolor finish pass, regenerated + user-approved 2026-10-30 (task 294) |
| animal-cow | 🐮 / 🐄; 🐄 | `game/games/animals.js`, `animal_counting.js`, `candy.js`, `animal_puzzle.js`, `racing-config.js`, `game/data/serbian.js`; `animal_puzzle.js`, racing decor | Animal flashcard/counting, candy set, farm puzzle/scenery, Serbian phonics; Farm puzzle and scenery | One canonical cow illustration; confirm it reads clearly at card and scenery sizes | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/cow.png` | Painted watercolor finish pass, regenerated + user-approved 2026-10-30 (task 294) |
| animal-lion | 🦁 | `game/games/animals.js` | Animal flashcard | Simple lion PNG | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/lion.png` | — |
| animal-elephant | 🐘 | `game/games/animals.js` | Animal flashcard | Shared softly painted elephant illustration; use only where the elephant glyph represents the animal | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/elephant.png` | — |
| animal-frog | 🐸 | `game/games/animals.js` | Animal flashcard/name mapping | Simple softly painted frog PNG; use only where the glyph represents the animal | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/frog.png` | — |
| animal-pig | 🐷 | `game/games/animal_counting.js`, `candy.js` | Counting and candy-game set | One shared simple pig PNG | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/pig.png` | — |
| animal-duck | 🦆 | `game/games/animal_counting.js`, `candy.js`, `spatial.js` | Counting, candy-game set, spatial scene | Simple duck in the bear's low-detail style; avoid the rejected elaborate duckling look | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/duck.png` | Painted watercolor finish pass, regenerated + user-approved 2026-10-30 (task 294) |
| animal-fox | 🦊 | Mentioned in the animals smoke-test mapping; verify runtime list in full source | Animal flashcard/name mapping | One shared simple fox PNG; confirm runtime use before integration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/fox.png` | — |
| animal-sheep | 🐑 | `game/games/animals.js:12`, `game/games/candy.js:20,33`, `game/data/serbian.js:165` (`Овца`), `game/games/animal_puzzle.js:8` (farm scene) | Animal flashcard, candy-game set, Serbian phonics, farm scene | One shared simple sheep illustration; rounded wool silhouette and restrained facial detail. Do not reuse the colouring-page sheep (`resources/coloring-redraw/Sheep.png`) — that is line art for a different purpose | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/sheep.png` | — |
| animal-horse | 🐴 | `game/games/animal_memory.js`, `candy.js`, `game/data/serbian.js` | Animal memory cards, candy-game set, Serbian number-sentence illustrations | One shared simple horse PNG; do not reuse the coloring-game SVG unless it passes finished-illustration requirements | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/horse.png` | — |
| animal-chicken | 🐔 | `game/games/animal_counting.js`; also candy smoke-test set | Counting and candy-game set | One shared simple chicken PNG; keep distinct from rooster-specific farm puzzle/scenery use unless visual semantics are confirmed | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/chicken.png` | — |
| animal-bear | 🐻 | `game/games/maze.js` | Maze start marker (“bear”) | Use the exact supplied bear reference if appropriate; assess scale/transparent crop | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/bear.png` | Canonical style anchor; the bundle copy is resampled to 1024x1024 (task 292), `Reference/bear.png` stays 800x800 |
| animal-mouse | 🐭 | `game/games/spatial.js:71`, `game/games/compare.js:9` | Object in the spatial scene; compare-game object set | One shared simple mouse PNG; reuse where the glyph means the animal | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/mouse.png` | — |
| animal-rabbit | 🐰 | `game/games/compare.js:9` | Compare-game object set | One shared simple rabbit PNG; reuse where the glyph means the animal | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/rabbit.png` | — |
| animal-owl | 🦉 | `game/games/racing-config.js:158` | Night-world decor | One shared simple owl PNG for scenery decor | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/owl.png` | — |
| animal-bat | 🦇 | `game/games/racing-config.js:158` | Night-world decor | One shared simple bat PNG for scenery decor | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/bat.png` | — |
| animal-monkey | 🐒 | `game/games/racing-config.js:114` | Jungle-world decor | One shared simple monkey PNG for scenery decor | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/monkey.png` | — |
| object-bone | 🦴 | `game/games/spatial.js` | Object in “Where is the bone?” spatial task | Simple bone PNG; keep silhouette clear | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/bone.png` | — |
| object-house | 🏠 | `game/games/maze.js` | Maze goal marker (“house”) | Simple cozy house PNG | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/house.png` | — |
| food-apple | 🍎 | `game/games/sorting.js` | Food sorting bin/item | One shared simple apple PNG | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/apple.png` | Painted watercolor finish pass, regenerated + user-approved 2026-10-30 (task 294) |
| food-cheese | 🧀 | `game/games/spatial.js:72` | Object in the spatial scene | One shared simple cheese PNG; reuse where the glyph means the food | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/cheese.png` | — |
| animal-pawprint | 🐾 | `game/games/sorting.js` | Animal-category bin label | Prefer a small paw icon (SVG or simple illustration); not necessarily watercolor | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/pawprint.png` | — |
| shape-blue-circle | 🔵 | `game/games/classroom.js` | Shape presentation | Replace emoji-like shape glyph with exact vector geometry/SVG, not generated raster art | SVG/CSS  | — | — |
| shape-purple-square | 🟪 | `game/games/classroom.js` | Shape presentation | Use vector geometry/SVG | SVG/CSS  | — | — |
| shape-red-triangle | 🔺 | `game/games/classroom.js` | Shape presentation | Use vector geometry/SVG | SVG/CSS  | — | — |
| reward-star | ⭐ | `game/games/classroom.js`, `game/games/piano.js` | Shape presentation and song-chip label | Distinguish shape-learning star from reward star; use SVG for geometry, use supplied star reference only where a reward illustration is semantically correct | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/star.png` | Raster-emoji art, resampled to 1024x1024 (task 292); not the painted family |
| music-drum | 🥁 | `game/games/rhythm.js` | Four rhythm pads, each labelled with a drum emoji despite different pitches | One simple illustrated drum reused across pads; alternatively use distinct drum-size variants only if musically meaningful | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/drum.png` | — |
| plant-seedling | 🌱 | `game/games/sequencing.js` | Plant-growth sequence, seed step | Simple seedling PNG | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/seedling.png` | — |
| plant-leaves | 🌿 | `game/games/sequencing.js`, adventure world names may use similar symbols | Plant-growth sequence, plant step | One simple leafy plant PNG if visual meaning matches | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/leaves.png` | — |
| flower | 🌼 | `game/games/sequencing.js` | Plant-growth sequence, flower step | Simple flower PNG; reuse only when meaning and scale fit | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED (`flower.png`, approved 2026-10-25) | — | — |
| flower-counter | 🌸 | `game/pages/racing3d.html` | 3D Racing UI flower counter | Small flat storybook flower or a consistent icon; do not alter the 3D world model | COVERED by `object-flower` (`flower.png`, approved 2026-10-25) — reuse where scale fits | — | — |
| celebration-confetti | 🎉 | `game/shared/celebration.js` fallback | Shared celebration overlay | Prefer a restrained celebration animation using CSS/SVG and/or approved star; avoid one large emoji glyph | REVIEW  | — | — |
| winter-snowflake | ❄ | `game/games/animal_puzzle.js` | Winter scene decoration drawn on canvas | Simple snowflake as SVG/canvas vector; generated watercolor not needed | SVG/CSS  | — | — |
| adventure-fish | 🐟 | `game/games/adventure-modes.js` | Animated underwater decoration drawn on canvas | Small fish PNG or simple procedural fish; preserve game engine and motion | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/fish.png` | Painted watercolor finish pass, regenerated + user-approved 2026-10-30 (task 294) |
| kitty-fish | 🐟 | `game/games/kitty-standalone.js` | Animated underwater decoration; Kitty character itself is out of scope | Reuse adventure-fish if visually appropriate | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/fish.png` | Same file as `adventure-fish`; painted finish pass 2026-10-30 (task 294) |
| kitty-pickaxe | ⛏ | `game/games/kitty-standalone.js` | Cave object/effect glyph | Small pickaxe PNG only if it is a visible gameplay object; otherwise simple SVG | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/pickaxe.png` | — |
| piano-song-star | ⭐ | `game/games/piano.js` | Song chip label for “Twinkle, Twinkle” | Prefer text label / small SVG star icon; do not automatically use reward illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/star.png` | Same file as `reward-star`; resampled to 1024x1024 (task 292) |
| r3d-title-car | 🏎️ | `game/pages/racing3d.html` | Page title decoration | Remove glyph or use project car icon/SVG; no generated watercolor asset required by default | REVIEW  | — | — |
| r3d-flower-counter | 🌸 | `game/pages/racing3d.html` | Flower/collectible counter | See shared flower row; keep 3D gameplay rendering unchanged | REVIEW  | — | — |
| r3d-world-button | 🌍 | `game/pages/racing3d.html` | World-selection UI | Consistent SVG UI icon or remove redundant decoration | UI ICON  | — | — |
| r3d-music-on | 🔊 | `game/pages/racing3d.html` | Music button state | Consistent SVG UI icon | UI ICON  | — | — |
| r3d-music-off | 🔇 | `game/pages/racing3d.html` | Music button state | Consistent SVG UI icon | UI ICON  | — | — |
| r3d-win-flag | 🏁 | `game/pages/racing3d.html` | Start/win modal decoration | Small SVG flag or remove decoration; not necessarily a generated illustration | REVIEW  | — | — |
| r3d-next-world-arrow | ➡️ | `game/pages/racing3d.html` | Next-world button | SVG arrow or text; no generated illustration | UI ICON  | — | — |
| r3d-restart-arrow | 🔄 | `game/pages/racing3d.html` | Restart button | SVG retry icon or text; no generated illustration | UI ICON  | — | — |
| r3d-favicon-car | 🏎️ | `game/pages/racing3d.html` | Inline SVG favicon containing emoji text | Replace with a real SVG/project icon if desired; outside illustration batch | APP ICON  | — | — |
| maze-start-bear | 🐻 | `game/games/maze.js` | Start marker | Same exact bear reference as animal-bear; avoid duplicate file | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/bear.png` | Same file as `animal-bear` |
| maze-goal-house | 🏠 | `game/games/maze.js` | Goal marker | Same house asset as object-house | COVERED by `object-house` (`house.png`, approved) | — | — |

## Additional source-confirmed candidates from the expanded all-pages audit

| ID | Current glyph / visual | Confirmed source location(s) | Current purpose | Proposed treatment | Status  | Existing WIP asset file/location | Production-ready asset file/location |
|---|---|---|---|---|---|---|---|
| object-car | 🚗 | `game/data/serbian.js:8`, `game/index.html:293`, driving favicon | Serbian phonics picture and hub tile/icon | Painted family-style car; use the existing driving-car image as a subject-shape/colour reference; favicon/UI may remain icon | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/car.png` | — |
| food-banana | 🍌 | `game/data/serbian.js`, Kitty collectible themes | Phonics vocabulary and collectible theme | One shared banana asset | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/banana.png` | — |
| animal-wolf | 🐺 | `game/data/serbian.js` | Serbian phonics picture | One shared simple wolf illustration; calm, readable, consistent with bear reference | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/wolf.png` | — |
| animal-caterpillar | 🐛 | `game/data/serbian.js`, `sequencing.js` | Phonics and life-cycle sequence | One shared caterpillar asset; curved segmented body, restrained detail, readable at card size | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/caterpillar.png` | — |
| animal-butterfly | 🦋 | `game/games/sequencing.js` (butterfly life-cycle sequence, stage 3: egg → caterpillar → butterfly) | Life-cycle sequencing | One clearly recognizable butterfly; default style guidance says no face/personification unless specifically approved | GENERATED / TECHNICAL QA MEASURED — USER VISUAL REVIEW PENDING | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/butterfly.png` | — |
| object-tree | 🌳 | `game/data/serbian.js`, `sequencing.js`, racing decor | Phonics, tree-growth sequence, scenery | One tree illustration if scale/use match | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/tree.png` | — |
| object-student | 🧑‍🎓 | `game/data/serbian.js` | Serbian phonics picture | Simple child/student illustration; not an existing game character | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/student.png` | — |
| object-screen | 🖥️ | `game/data/serbian.js` | Serbian phonics picture | Simple computer monitor illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/screen.png` | — |
| object-needle | 🪡 | `game/data/serbian.js` | Serbian phonics picture | Simple needle/thread illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/needle.png` | — |
| object-heart | ❤️ | `game/data/serbian.js` | Word/picture for love | Simple heart shape; SVG is likely sufficient | SVG/CSS  | — | — |
| object-heart-cuddle | ❤️ | `game/games/cat_forest.js` | Cat Forest cuddle/tap feedback (spawnFx burst on cat tap) | Painted heart illustration rendered via Art.draw() on canvas during cuddle feedback; register ❤️ → object-heart in art-registry.js | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/heart.png` | `game/assets/art/object-heart.webp` |
| object-nose | 👃 | `game/data/serbian.js` | Body-part phonics picture; Serbian phonics vocabulary | Simple nose illustration if the phonics picture card needs it | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/nose.png` | — |
| object-pig-nose | 🐽 | `game/data/serbian.js` | Word for snout | Reuse pig asset only if the teaching meaning remains clear; otherwise distinct snout icon | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/pig-nose.png` | — |
| object-eye | 👁️ | `game/data/serbian.js` | Body-part phonics picture; Serbian phonics vocabulary | Simple eye illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/eye.png` | — |
| animal-turkey | 🦃 | `game/data/serbian.js` | Serbian phonics picture; Serbian phonics vocabulary | Simple turkey illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/turkey.png` | — |
| object-ear | 👂 | `game/data/serbian.js` | Body-part phonics picture; Serbian phonics vocabulary | Simple ear illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/ear.png` | — |
| animal-flamingo | 🦩 | `game/data/serbian.js` | Serbian phonics picture | Simple flamingo illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/flamingo.png` | — |
| object-helicopter | 🚁 | `game/data/serbian.js:33` (`Хеликоптер`) | Serbian phonics picture; Serbian phonics vocabulary | Simple helicopter illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/helicopter.png` | — |
| object-flower | 🌼 | `game/data/serbian.js:34` (phonics word `Цвет`), `game/games/sequencing.js:18` (label `Цвет`, plant-growth step 2), maze/racing decor | Phonics picture, sequence and decor | One shared flower where the meaning and scale fit | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/flower.png` | — |
| object-sailboat | ⛵ | `game/data/serbian.js:35` (`Чамац`) | Serbian phonics picture; Serbian phonics vocabulary | Simple sailboat illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/sailboat.png` | — |
| object-sweater | 🧥 | `game/data/serbian.js:36` (`Џемпер`) | Serbian phonics picture; Serbian phonics vocabulary | Simple sweater illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/sweater.png` | — |
| object-hat | 🎩 | `game/data/serbian.js:37` (`Шешир`) | Serbian phonics picture; Serbian phonics vocabulary | Simple hat illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/hat.png` | — |
| food-strawberry | 🍓 | `game/games/sorting.js`, `kitty-standalone.js` | Sorting item and Kitty collectible | One shared strawberry illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/strawberry.png` | — |
| food-grapes | 🍇 | `compare.js`/Kitty collectible themes | Comparison object and Kitty collectible | One shared grape bunch | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/grapes.png` | — |
| food-orange | 🍊 | `compare.js` | Comparison object | Simple orange illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/orange.png` | — |
| food-pear | 🍐 | `compare.js` | Comparison object | Simple pear illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/pear.png` | — |
| food-watermelon | 🍉 | `kitty-standalone.js` | Kitty collectible | Simple watermelon slice | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/watermelon.png` | — |
| food-carrot | 🥕 | `sequencing.js`, `kitty-standalone.js` | Growth sequence result and Kitty collectible | One shared carrot illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/carrot.png` | — |
| food-apple-green | 🍏 | `sequencing.js` | Unripe fruit sequence step | Separate from red apple because color conveys sequence stage | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/apple-green.png` | — |
| object-egg | 🥚 | `game/games/sequencing.js:26` (label `Јаје`, stage 1 of the egg → chick → bird sequence) and `game/games/sequencing.js:46` (label `Јаје`, stage 1 of the egg → caterpillar → butterfly sequence) | Egg-to-bird and egg-to-butterfly sequences | One shared simple egg illustration for both sequences: a smooth upright oval shell, warm cream-beige, a scatter of medium warm-brown speckles, one deeper tan shaded side — no face, no crack, no nest, no ribbon; must read at card size | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/egg.png` | Painted iteration 3, user-approved 2026-10-30 (task 294) |
| animal-chick | 🐣 | `sequencing.js`; `sequencing.js`, `compare.js` | Egg-to-bird sequence; Egg-to-bird sequence and comparison pool | One shared simple chick illustration; clearly juvenile and distinct from adult chicken | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/chick.png` | — |
| animal-bird | 🐦 | `game/games/sequencing.js:28` (label `Птица`), stage 3 of the egg → chick → bird sequence | Egg-to-bird sequence | One shared simple bird illustration; a generic small songbird, clearly distinct from the chick and the chicken; rounded compact body, short small beak, one simple wing, short tail, small feet, muted natural palette, tiny understated dark eye | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/bird.png` | — |
| object-soap | 🧼 | `game/games/sequencing.js` (washing sequence, step 2) | Washing sequence | One simple, uniform rectangular bar of soft pastel-pink soap with rounded corners and a few delicate bubbles at the edges; matte watercolor/paper finish, no face or packaging | GENERATED / TECHNICAL QA MEASURED — USER VISUAL REVIEW PENDING | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/soap.png` | — |
| object-water-drop | 💧 | `game/games/sequencing.js:31` (label `Прљаво`, step 1 of the wash sequence 💧 → 🧼 → ✨), `game/games/sequencing.js:52` (label `Заливам`, the watering step of the vegetable sequence), the dino lake collectible (`game/games/dino.js:137`), the fastcat lake theme (`game/games/fastcat.js:130`) and the racing puddle hazard (`game/games/racing-config.js:5`) | Washing sequence, plant watering, lake collectibles, racing puddle | One shared water drop if visually appropriate: a plump upright teardrop in a muted grey blue with one soft highlight — no face, no splash, no puddle spreading under it; must read as a drop and not a grey blob at card size | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/water-drop.png` | — |
| object-acorn | 🌰 | `game/games/sequencing.js` (tree-growth sequence, stage 1: acorn → sprout → tree) | Tree-growth sequence | One shared simple acorn illustration; recognizable nut and cap, no face or extra scene elements | GENERATED / TECHNICAL QA MEASURED — USER VISUAL REVIEW PENDING | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/acorn.png` | — |
| object-sunflower | 🌻 | `game/games/sequencing.js` (sunflower sequence, stage 3) and racing decor | Plant-growth sequence and scenery | One shared sunflower illustration, reused only where meaning and scale fit | GENERATED / TECHNICAL QA MEASURED — USER VISUAL REVIEW PENDING | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/sunflower.png` | — |
| object-mushroom | 🍄 | `game/games/animal_puzzle.js:7` (forest puzzle), `game/games/cat_forest.js:78` (gift), `game/games/kitty-standalone.js:701` (collectible) | Forest puzzle, Cat Forest gift and Kitty collectible | One shared mushroom | GENERATED / TECHNICAL QA MEASURED — USER VISUAL REVIEW PENDING | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/mushroom.png` | — |
| animal-zebra | 🦓 | `animal_puzzle.js` | Savanna puzzle | Simple zebra illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/zebra.png` | — |
| animal-giraffe | 🦒 | `animal_puzzle.js` | Savanna puzzle | Simple giraffe illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/giraffe.png` | — |
| animal-deer | 🦌 | `animal_puzzle.js`, racing decor | Forest puzzle and winter scenery | One shared deer illustration if appropriate | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/deer.png` | — |
| animal-squirrel | 🐿️ | `animal_puzzle.js` | Forest puzzle | Simple squirrel illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/squirrel.png` | — |
| animal-rooster | 🐓 | `game/games/animal_puzzle.js:8` (farm puzzle scene), `game/games/racing-config.js:180` (racing decor) | Farm puzzle and scenery | Its own picture, kept distinct from the approved hen (`chicken.png`): large red comb and wattle, golden-orange hackles, rich russet body, long arching deep green-black sickle tail, sturdy yellow legs | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/rooster.png` | — |
| object-tractor | 🚜 | `animal_puzzle.js`, racing decor | Farm puzzle and scenery | One shared tractor illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/tractor.png` | — |
| object-rocket | 🚀 | `animal_puzzle.js`, space game/hub | Space puzzle, page decoration, hub tile | Reuse one rocket illustration for large game artwork; UI may use SVG | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/rocket.png` | — |
| object-planet | 🪐 | `animal_puzzle.js`, driving/space/racing decor | Puzzle and game-world object | One shared planet illustration where meaning matches | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/planet.png` | — |
| object-astronaut | 👨‍🚀 | `animal_puzzle.js` | Space puzzle | Simple astronaut illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/astronaut.png` | — |
| object-snowman | ⛄ | `animal_puzzle.js`, driving/racing decor | Winter puzzle and collectible scenery | One shared snowman illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/snowman.png` | — |
| object-sled | 🛷 | `animal_puzzle.js` | Winter puzzle | Simple sled illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/sled.png` | — |
| animal-penguin | 🐧 | `animal_puzzle.js` | Winter puzzle | Simple penguin illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/penguin.png` | — |
| object-birthday-cake | 🎂 | `game/data/serbian.js:29` (`Торта`), `piano.js` | Phonics picture and song label | One shared cake illustration; piano UI may use smaller icon | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/birthday-cake.png` | — |
| object-bell | 🔔 | `piano.js` | Song label | Simple bell or SVG icon | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/bell.png` | - |
| object-balloons | 🎈 | `compare.js` | Comparison object | Simple balloon illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/balloons.png` | — |
| object-rainbow | 🌈 | `game/index.html` | Main hub title and favicon; Main hub brand/title/favicon | Small brand illustration/logo; treat as hub branding rather than game object | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/rainbow.png` | - |
| object-school | 🏫 | `game/index.html`, `classroom.html` | Hub/classroom icon | Prefer consistent small UI icon or reuse a simple school illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/school.png` | - |
| object-notebook | 📝 | `game/index.html` | Learning hub tile | UI icon or small illustration depending on tile style | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/notebook.png` | - |
| object-gamepad | 🎮 | `game/index.html` | Game hub label | UI icon, not watercolor object by default | UI ICON  | — | — |
| object-playing-cards | 🃏 | `game/index.html`, `animal_memory.html` | Memory hub/card-back symbol | Replace card-back with a designed card pattern; hub icon can remain UI | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/playing-cards.png` | - |
| object-puzzle-piece | 🧩 | `game/index.html` | Puzzle hub icon | SVG/UI icon or reuse designed puzzle-piece asset if used as a game object | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/puzzle-piece.png` | - |
| object-scale | ⚖️ | `game/index.html` | Compare-game hub icon | SVG/UI icon | UI ICON  | — | — |
| object-basket | 🧺 | `game/index.html` | Sorting-game hub icon | SVG/UI icon or small basket illustration if prominent | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/basket.png` | - |
| object-calendar | 📆 | `game/index.html` | Sequencing hub icon | UI icon | UI ICON  | — | — |
| object-compass | 🧭 | `game/index.html` | Spatial-game hub icon | UI icon or small illustration depending on visual redesign scope | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/compass.png` | - |
| object-pencil | ✏️ | `game/index.html`, `tracing.html`, tracing celebration | Hub, tracing intro/activity and celebration | Reuse simple pencil illustration for prominent objects; controls may use SVG | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/pencil.png` | - |
| object-paint-palette | 🎨 | hub/classroom/coloring | Game hub and coloring controls | UI icon for controls; no need for multiple generated assets | UI ICON  | — | — |
| object-medal | 🏅 | `coloring.js`, `kids_games.js`, `piano.html`; shared celebration, coloring, kids game, piano | Reward/celebration | Prefer consistent reward illustration; consider reusing the golden star for generic reward moments if semantically suitable | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/medal.png` | - |
| object-lightbulb | 💡 | `matching_game.html` | Hint button | SVG/CSS UI icon | UI ICON  | — | — |
| object-search | 🔍 | `animals.html` | Find-animal control | SVG/CSS UI icon | UI ICON  | — | — |
| object-trash | 🗑️ | `coloring.html`, parent page | Clear/reset controls | SVG/CSS UI icon | UI ICON  | — | — |
| object-progress-chart | 📊 | `parent.html`; `game/pages/parent.html` | Parent dashboard heading; Progress dashboard | SVG/CSS UI icon | UI ICON  | — | — |
| object-download | 📥 | `parent.html`; `game/pages/parent.html` | Download/offline button; Offline download action | SVG/CSS UI icon | UI ICON  | — | — |
| object-lock | 🔒 | `parent.html`; `game/pages/parent.html` | Parent area icon/title; Parent area | SVG/CSS UI icon | UI ICON  | — | — |
| object-sound | 🔊 / 🔇 | Many pages and shared/game scripts | Sound/music toggle or sound action | One consistent SVG icon pair; not generated illustrations | UI ICON  | — | — |
| object-world-globe | 🌍 | Shared adventure pages and 3D Racing page | World-selection button/title/hint | One consistent SVG globe icon; no generated image needed by default | UI ICON  | — | — |
| object-finish-flag | 🏁 | `racing3d.html` | Start/win UI | SVG flag or remove decorative glyph | UI ICON  | — | — |
| object-retry | 🔄 / 🔁 | adventure, maze, parent, racing3d, rhythm | Restart/update/repeat controls | One consistent SVG icon family | UI ICON  | — | — |
| object-next-arrow | ➜ / ➡️ | animal counting, puzzle, animals, coloring, tracing | Next/navigation controls | SVG arrow | UI ICON  | — | — |
| object-celebration | 🎉 / ✨ / 🌟 | shared celebration, counting, matching, adventure, sequencing | Success/feedback and small effects | Use restrained CSS/SVG particles and the approved star where appropriate | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/celebration.png` | - |
| object-book-picture | 🖼️ | `coloring.js` | Coloring mode toggle | UI icon | UI ICON  | — | — |
| object-music-note | 🎵 | `piano.js`, `rhythm.js` | Music prompt/label | SVG icon or retain text symbol | UI ICON  | — | — |
| object-drum | 🥁 | `rhythm.js`, `rhythm.html`, hub | Rhythm pads and activity icon | One canonical drum illustration for prominent pads; hub/control may use icon | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/drum.png` | - |
| object-season-leaf | 🍂 | `classroom.html`, `racing-config.js` | Seasons activity and racing scenery | One shared leaf illustration if it is a gameplay visual; UI tile may use icon | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/season-leaf.png` | — |
| object-snowflake | ❄️ | `animal_puzzle.js`, driving/racing config | Winter decoration/collectible | SVG snowflake for tiny effects; illustration only if a large collectible | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/snowflake.png` | - |
| object-shell | 🐚 | `game/games/ocean.js`, `driving.js`, `kitty-standalone.js`, `racing-config.js` | Shared collectible and scenery | One shared shell asset across all listed uses | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/shell.png` | — |
| object-fish | 🐟 | `adventure-modes.js`, `kitty-standalone.js`, Serbian phonics, ocean | Shared underwater decor, phonics and ocean visual | **One canonical fish asset** reused wherever suitable; no separate adventure-fish/kitty-fish files | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/fish.png` | - |
| object-pickaxe | ⛏ | `kitty-standalone.js` | Cave gameplay glyph | SVG or simple illustrated pickaxe if visibly used as a game object | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/pickaxe.png` | - |
| object-sparkles | ✨ | `kitty-standalone.js`, `sequencing.js` | Cave/effect glyph and clean-sequence result | Prefer CSS/SVG effect; no unique PNG needed | SVG/CSS  | — | — |
| object-gem | 💎 | dino/ocean collectible themes | Collectible | One shared gem asset | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/gem.png` | — |
| object-moon | 🌙 | classroom, driving/dino/ocean/space worlds | Moon/time/collectible motif | One shared moon illustration for gameplay objects; classroom time icon may remain UI | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/moon.png` | — |
| object-candy-lollipop | 🍭 | `driving.js`, `racing-config.js` | Collectible and candy scenery | One shared lollipop asset | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/lollipop.png` | — |
| object-candy-wrapped | 🍬 | `racing-config.js` | Candy-world scenery | One simple wrapped candy asset | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/wrapped-candy.png` | — |
| object-cupcake | 🧁 | `racing-config.js`; `game/games/racing-config.js` | Candy-world scenery; Candy world decor | One cupcake asset | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/cupcake.png` | — |
| object-donut | 🍩 | `racing-config.js`; `game/games/racing-config.js` | Candy-world scenery; Candy world decor | One donut asset | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/donut.png` | — |
| object-candy-rice | 🍡 | `racing-config.js`; `game/games/racing-config.js` | Candy-world scenery; Candy world decor | Simple dango/skewer asset if retained in scenery | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/dango.png` | — |
| object-palm-tree | 🌴 | driving/Kitty/racing config | Island/tropical scenery and collectible context | One shared palm tree asset | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/palm-tree.png` | — |
| object-island | 🏝️ | `dino.js`; `game/games/dino.js` | Island collectible/theme glyph; World collectible/theme glyph | Could be a simple island illustration if this glyph is visibly rendered as an object | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/island.png` | — |
| object-volcano | 🌋 | `dino.js`; `game/games/dino.js` | Volcano collectible/theme glyph; World collectible/theme glyph | Simple volcano asset only if visibly rendered as collectible | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/volcano.png` | — |
| object-cactus | 🌵 | driving/dino theme collectibles | Desert theme | One shared cactus asset | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/cactus.png` | — |
| object-parrot | 🦜 | `dino.js`, racing decor | Tropical collectible/scenery | One shared parrot asset | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/parrot.png` | — |
| object-butterfly | 🦋 | maze/racing decor | Garden/forest scenery | One shared butterfly asset | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/butterfly.png` | - |
| object-puddle | 💧 | `racing-config.js` | Racing obstacle | Use a simple shape/SVG if it is a small gameplay hazard | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/puddle.png` | - |
| object-rock | 🪨 | `racing-config.js` | Racing obstacle | Use simple SVG/geometry if small; no generated illustration by default | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/rock.png` | - |
| object-road-barrier | 🚧 | `racing-config.js` | Racing obstacle | Small barrier illustration only if emoji is actually rendered in-game | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/road-barrier.png` | - |
| object-satellite | 🛰️ | `space.js`; `game/games/space.js` | Space collectible/theme glyph; World collectible/theme glyph | Simple satellite illustration if visibly rendered | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/satellite.png` | — |
| object-telescope | 🔭 | `space.js`; `game/games/space.js` | Space collectible/theme glyph; World collectible/theme glyph | Simple telescope illustration if visibly rendered | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/telescope.png` | — |
| object-ice-cube | 🧊 | `space.js`; `game/games/space.js` | Space collectible/theme glyph; World collectible/theme glyph | Simple ice cube asset if visibly rendered | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/ice-cube.png` | — |
| object-spiral | 🌀 | `space.js`; `game/games/space.js` | Space collectible/theme glyph; World collectible/theme glyph | Prefer vector effect if used as a swirl, not a physical object | SVG/CSS  | — | — |
| object-comet | 💫 / 🌠 | `space.js`, racing decor | Space effect/decoration | Vector effect or simple image depending on actual rendering size | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/comet.png` | — |

## Source-audit coverage and findings

A literal Unicode pictograph scan was completed against the canonical runtime files under `game/`: all first-party `.js`, `.mjs`, `.html`, `.css`, and `.json` files returned by the repository tree, including `game/index.html`, all game pages, all game modules, shared modules, CSS, manifests, and service-worker files. The third-party minified Three.js library was excluded. Comments and explanatory prose may contain emoji too; the scan is a candidate-finding pass, not proof that every glyph is actually rendered.

Important source-specific findings that need careful treatment:
- `game/data/serbian.js` has 28 alphabet picture records plus counting records for 1–20. Reuse the canonical animal/object art for repeated concepts; do not generate a separate image for every letter or number.
- `game/games/compare.js` has a dynamic object pool containing animal faces, rabbit, chick variants, fruits, star variants, and a balloon. Any generated object must work at the actual comparison scale.
- `game/games/adventure.js`, `adventure-modes.js`, `dino.js`, `driving.js`, `ocean.js`, `space.js`, `kitty-standalone.js`, and `racing-config.js` contain per-world collectible/decor glyphs. Keep character sprites and existing engine/rendering behavior intact; only replace non-character glyphs that are actually rendered.
- `game/games/racing3d.mjs` has emoji in UI text/fallbacks (sound state and finish flag), while world objects and pickups are rendered as 3D meshes. Do not replace those meshes with 2D art.
- Page-level emoji include favicons, hub tiles, labels, card backs, rewards, and controls. Controls and favicons should generally be handled as SVG/CSS or app-icon work rather than watercolor assets.
- No literal emoji were found in the scanned shared input/audio/navigation utilities or primary design-token/component CSS files; shared celebration does have an emoji fallback.


## Additional canonical concepts found in the literal scan

These are source-confirmed concepts/use sites that were not fully represented in the earlier rows. Merge each with an existing row above when the same semantic asset already exists; IDs are canonical suggestions, not a requirement to create one image per glyph occurrence.

| ID | Current glyph | Confirmed source location(s) | Current purpose | Proposed treatment | Status |
|---|---|---|---|---|---|
| animal-rabbit | 🐰 | `game/games/compare.js`, `spatial.js` | Comparison pool and spatial scene | One simple rabbit illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED (WIP: `assets_work_in_progress_bundle/rabbit.png`) |
| animal-baby-chick | 🐤 | `game/games/compare.js`, `spatial.js` | Comparison pool and spatial scene | Reuse chick only if visual distinction is not pedagogically needed; otherwise keep a separate canonical variant | COVERED by `animal-chick` (`chick.png`, approved) — reuse chick; no separate asset |
| animal-mouse | 🐭 | `game/games/spatial.js` | Spatial scene / position task | Simple mouse illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED (WIP: `assets_work_in_progress_bundle/mouse.png`) |
| food-cheese | 🧀 | `game/games/spatial.js` | Spatial scene / position task | Simple cheese illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED (WIP: `assets_work_in_progress_bundle/cheese.png`) |
| object-ball | ⚽ | `game/games/spatial.js` | Spatial scene / position task | Keep a clear, simple ball illustration; SVG may be sufficient | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/ball.png` | — |
| object-pine-tree | 🌲 | `game/games/racing-config.js` | Winter/forest scenery | Reuse tree family only if evergreen silhouette is distinct enough | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/pine-tree.png` | — |
| object-mountain | ⛰️ | `game/games/racing-config.js` | Racing scenery | SVG/CSS scenery shape or one simple illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/mountain.png` | — |
| object-beach-umbrella | ⛱️ | `game/games/racing-config.js` | Beach scenery | Simple illustration only if the glyph is actually visible at meaningful size | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/beach-umbrella.png` | — |
| object-surfboard | 🏄 | `game/games/racing-config.js` | Beach scenery | Usually remove/replace with a simple vector; avoid unnecessary tiny art | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/surfboard.png` | — |
| object-wave | 🌊 | `game/games/racing-config.js` | Ocean scenery | CSS/SVG wave or one simple image, depending on render scale | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/wave.png` | — |
| object-skis | 🎿 | `game/games/racing-config.js` | Winter scenery/collectible | Small SVG or illustration if prominent | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/skis.png` | — |
| object-skier | ⛷️ | `game/games/racing-config.js` | Winter scenery | Likely remove if tiny decorative clutter; otherwise simple vector | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/skier.png` | — |
| object-evergreen-lantern | 🏮 | `game/games/racing-config.js` | Night scenery | Simple vector/illustration only if retained | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/evergreen-lantern.png` | — |
| animal-owl | 🦉 | `game/games/racing-config.js` | Night scenery | One simple owl illustration if retained as a visible object | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED (WIP: `assets_work_in_progress_bundle/owl.png`) |
| animal-bat | 🦇 | `game/games/racing-config.js` | Night scenery | One simple bat illustration if retained as a visible object | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED (WIP: `assets_work_in_progress_bundle/bat.png`) |
| animal-monkey | 🐒 | `game/games/racing-config.js` | Tropical scenery | One simple monkey illustration if retained | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED (WIP: `assets_work_in_progress_bundle/monkey.png`) |
| object-grass | 🌾 | `game/games/racing-config.js` | Farm scenery | Simple vector or shared grass/plant art | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/grass.png` | — |
| object-spaceship | 🛸 | `game/games/racing-config.js` | Space scenery | Reuse a spaceship illustration only if visually distinct from the rocket | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/spaceship.png` | — |
| object-galaxy | 🌌 | `game/games/space.js`, `racing-config.js` | Space world theme/scenery | Prefer background treatment, not a standalone object asset | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/galaxy.png` | - |
| object-meteor | 🌠 | `game/games/space.js`, `racing-config.js` | Space collectible/effect | SVG/canvas effect likely better than watercolor art | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/meteor.png` | - |
| object-lightning | ⚡ | `game/games/racing3d.mjs` | Speed-boost comment/effect label | SVG/CSS effect; not an illustration candidate unless actually rendered as a glyph | SVG/CSS |
| object-arrow-right | ➜ / ➡ / ➡️ | multiple game pages/modules | Next/navigation controls | One consistent SVG/CSS arrow; never generate image assets for it | UI ICON |
| object-eye-button | 👁 / 👁️ | `game/games/animal_puzzle.js` | Peek/reveal picture control | SVG/CSS icon | UI ICON |
| object-calendar-clock | 🕰️ | `game/games/classroom.js`, `classroom.html` | Time activity icon | SVG/CSS icon or a designed clock face | UI ICON |
| object-seasons-leaf | 🍂 | `game/pages/classroom.html`, `game/games/racing-config.js` | Seasons tile and scenery | One leaf illustration if used as scenery; tile may remain icon | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/season-leaf.png` | - | (reuses season-leaf.png)
| object-sun | ☀️ | `game/games/classroom.js` | Time-of-day teaching scene | SVG/canvas sun or simple illustration depending on display size | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/sun.png` | - |
| object-sunrise | 🌅 | `game/games/classroom.js` | Time-of-day teaching scene | Reuse a sunrise scene only if it is a prominent teaching image | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/sunrise.png` | - |
| object-sunset | 🌇 | `game/games/classroom.js` | Time-of-day teaching scene | Reuse a sunset scene only if it is a prominent teaching image | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/sunset.png` | - |
| object-night-sky | 🌙 | `game/games/classroom.js` and several world configs | Time-of-day teaching and world motif | Reuse canonical moon; avoid separate duplicates | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/night-sky.png` | - |
| object-cards-pattern | 🃏 | `game/pages/animal_memory.html`, `matching_game.html`, hub | Memory card-back and game tile | Design a proper card-back pattern; do not use a playing-card emoji as a large card face | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/cards-pattern.png` | - |
| object-heart-shape | ❤️ | `game/data/serbian.js` | Serbian phonics vocabulary | SVG shape is preferable to a generated raster image | SVG/CSS |
| object-pig-snout | 🐽 | `game/data/serbian.js` | Serbian phonics vocabulary | Pig image may not clearly teach “snout”; use a distinct crop/icon if required | COVERED by `object-pig-nose` (`pig-nose.png`, approved 2026-10-25) |
| object-monitor | 🖥️ | `game/data/serbian.js` | Serbian phonics vocabulary | Simple monitor illustration | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/screen.png` | - | (reuses screen.png)
| object-needle-thread | 🪡 | `game/data/serbian.js` | Serbian phonics vocabulary | Simple needle/thread illustration | COVERED by `object-needle` (`needle.png`, approved 2026-10-25) |
| object-clock | 🕰️ | `game/games/classroom.js`, `classroom.html` | Time activity and day/night scene | Use a clear clock face; consider SVG at UI size | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/clock.png` | - |
| object-music-bell | 🔔 | `game/games/piano.js` | Song label | SVG or small bell illustration depending on prominence | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/bell.png` | - | (reuses bell.png)
| object-hint-bulb | 💡 | `game/pages/matching_game.html` | Hint control | SVG/CSS UI icon | UI ICON |
| object-search-glass | 🔍 | `game/pages/animals.html` | Find-animal control | SVG/CSS UI icon | UI ICON |
| object-trash-bin | 🗑 / 🗑️ | `game/pages/coloring.html`, `parent.html` | Clear/reset controls | SVG/CSS UI icon | UI ICON |
| object-card-stack | 🃏 | `game/index.html`, `animal_memory.html` | Memory game icon/card back | Replace card-back with a designed pattern; tile may use UI icon | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/card-stack.png` | - |
| object-celebration-sparkle | ✨ / 🌟 | sequencing, Kitty, adventure and success states | Success/effect | CSS/SVG particles and approved star; no duplicate sparkle PNGs | SVG/CSS |
| object-wrapped-candy | 🍬 | `game/games/racing-config.js` | Candy world decor | One canonical wrapped candy image only if visible enough | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/wrapped-candy.png` |
  | cat-forest-tabby | 🐈 | `game/games/cat_forest.js:64` | Cat Forest named cat (tabby look) | Illustrated tabby cat for the ten named cats | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/cat-forest-tabby.png` | - |
| cat-forest-black-cat | 🐈‍⬛ | `game/games/cat_forest.js:67` | Cat Forest named cat (black look) | Illustrated black cat | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/cat-forest-black-cat.png` | - |
  | cat-forest-tiger | 🐯 | `game/games/cat_forest.js:71` | Cat Forest named cat (tiger look) | Illustrated tiger-striped cat | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/cat-forest-tiger.png` | - |
| cat-forest-leopard | 🐆 | `game/games/cat_forest.js:72` | Cat Forest named cat (leopard look) | Illustrated spotted cat | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/cat-forest-leopard.png` | - |
| food-milk | 🥛 | `game/games/cat_forest.js:57` | Cat Forest treat | Illustrated milk glass | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/food-milk.png` | - |
| food-chicken-leg | 🍗 | `game/games/cat_forest.js:58` | Cat Forest treat | Illustrated chicken leg | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/food-chicken-leg.png` | - |
| food-sushi | 🍣 | `game/games/cat_forest.js:59` | Cat Forest treat | Illustrated sushi | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/food-sushi.png` | - |
| food-cookie | 🍪 | `game/games/cat_forest.js:60` | Cat Forest treat | Illustrated cookie | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/food-cookie.png` | - |
| object-crown | 👑 | `game/games/cat_forest.js:68,75` | Cat Forest deco | Illustrated crown | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/object-crown.png` | - |
| object-ribbon | 🎀 | `game/games/cat_forest.js:68` | Cat Forest deco | Illustrated ribbon | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/object-ribbon.png` | - |
| plant-clover | 🍀 | `game/games/cat_forest.js:78` | Cat Forest deco | Illustrated clover | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/plant-clover.png` | - |
| flower-tulip | 🌷 | `game/games/cat_forest.js:78` | Cat Forest deco | Illustrated tulip | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/flower-tulip.png` | - |
| object-plate | 🍽️ | `game/pages/cat_forest.html:90` | Cat Forest deco | Illustrated plate | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/object-plate.png` | - |
| weather-rain | 🌧️ | `game/games/cat_forest.js:419` | Cat Forest deco | Illustrated rain cloud | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/weather-rain.png` | - |
| animal-crab | 🦀 | `game/games/ocean.js:116` | Ocean collectible/decor | Illustrated crab | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/animal-crab.png` | - |
| animal-dolphin | 🐬 | `game/games/ocean.js:159` | Ocean collectible/decor | Illustrated dolphin | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/animal-dolphin.png` | - |
  | animal-octopus | 🐙 | `game/games/ocean.js:200` | Ocean collectible/decor | Illustrated octopus | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/animal-octopus.png` | - |
| animal-whale | 🐋 | `game/games/ocean.js:240` | Ocean collectible/decor | Illustrated whale | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/animal-whale.png` | - |
| object-anchor | ⚓ | `game/games/ocean.js:159` | Ocean collectible/decor | Illustrated anchor | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/object-anchor.png` | - |
| object-money-bag | 💰 | `game/games/ocean.js:240` | Ocean collectible/decor | Illustrated money bag | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/object-money-bag.png` | - |
  | animal-dinosaur | 🦕 | `game/games/dino.js:832` | Dino playable hero | Illustrated dinosaur hero | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/animal-dinosaur.png` | - |
| flower-hibiscus | 🌺 | `game/games/dino.js:80`, `game/games/racing-config.js:114` | Jungle racing decor | Illustrated hibiscus | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/flower-hibiscus.png` | - |
| object-boy | 👦 | `game/games/animal_puzzle.js:3` | Animal puzzle park pair | Illustrated boy | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/object-boy.png` | - |
| object-girl | 👧 | `game/games/animal_puzzle.js:3` | Animal puzzle park pair | Illustrated girl | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/object-girl.png` | - |
| object-yarn | 🧶 | `game/games/animal_puzzle.js:4` | Animal puzzle home prop | Illustrated yarn ball | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/object-yarn.png` | - |
| object-potted-plant | 🪴 | `game/games/animal_puzzle.js:4` | Animal puzzle home prop | Illustrated potted plant | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/object-potted-plant.png` | - |
| food-rice-ball | 🍙 | `game/games/kitty-standalone.js:790` | Kitty Japan collectible | Illustrated rice ball (onigiri) | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/food-rice-ball.png` | - |
  | object-gift | 🎁 | `game/games/kitty-standalone.js:818` | Kitty North-pole collectible | Illustrated gift box | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/object-gift.png` | - |
| animal-ladybug | 🐞 | `game/games/maze.js:99` | Maze garden motif | Illustrated ladybug | CANDIDATE (prompt pending) | - | - |
  | object-flag | 🚩 | `game/games/maze.js:122` | Maze start marker | Illustrated flag | GENERATED / USER-APPROVED / TECHNICAL QA MEASURED | `resources/General_reviews\Asset_Generation\assets_work_in_progress_bundle/object-flag.png` | - |

## Explicit exclusions

- All Explorer character sprites/animation frames.
- All Kitty character sprites/animation frames.
- All 3D Racing models, meshes, geometry, world objects, lighting, and rendering.
- Existing good PNG illustrations (including dinosaurs and driving car) unless separately approved for replacement.
- Numeric/letter glyphs, ordinary text, UI arrows, sound controls, and basic geometric shapes when SVG/CSS is more suitable.
- Any emoji appearing only in tests, documentation, comments, or duplicate `docs/` files; those are not runtime asset uses.

## Inventory row requirements

Every final row must include:
1. Stable asset ID
2. Exact game/component and source file
3. Exact current emoji glyph(s)
4. Meaning/use and whether interactive/decorative
5. Shared asset ID where reuse is possible
6. Treatment: generated illustration / SVG-CSS icon / keep text / remove decoration
7. Status: AUDIT / REVIEW / APPROVED / GENERATED / QA / READY FOR IMPLEMENTATION
8. Implementation notes and QA caveats

## Technical QA facts for the work-in-progress bundle (measured 2026-10-21; rows refreshed 2026-10-30, task 294)

Measured with `node tools/asset_qa.js <dir> --against Reference/bear.png`. These are objective
measurements only — they say nothing about how the pictures look.

- `palette-match` = histogram intersection against the canonical bear (1 = same colour distribution).
- `small contrast` = legibility proxy after downscaling to 64x64 (low = the subject fades at card size).
- `alpha` = share of fully opaque / transparent / semi-transparent pixels.

| file | canvas | format | alpha op/tr/part % | palette-match | small contrast | family |
|---|---|---|---|---|---|---|
| bear.png | 1024x1024 | rgb | 100/0/0 | 1.0000 | 110.5 | canonical anchor (resampled 800 -> 1024, task 292) |
| chicken.png | 1254x1254 | rgb | 100/0/0 | 0.7475 | 69.7 | painted |
| horse.png | 1448x1086 | rgb | 100/0/0 | 0.7142 | 98.1 | painted |
| lion.png | 1448x1086 | rgb | 100/0/0 | 0.6746 | 125.1 | painted |
| frog.png | 1448x1086 | rgb | 100/0/0 | 0.6700 | 80.7 | painted |
| chick.png | 1254x1254 | rgb | 100/0/0 | 0.6732 | 58.9 | painted |
| elephant.png | 1536x1024 | rgb | 100/0/0 | 0.6596 | 102.9 | painted |
| sheep.png | 1254x1254 | rgb | 100/0/0 | 0.4186 | 61.6 | painted |
| rooster.png | 1024x1024 | rgb | 100/0/0 | 0.5042 | 136.4 | painted |
| bird.png | 1024x1024 | rgb | 100/0/0 | 0.0192 | 55.6 | painted (iteration 2, 2026-10-22) |
| fox.png | 1254x1254 | rgb | 100/0/0 | 0.1596 | 116.9 | painted |
| dog.png | 1024x1024 | rgb | 100/0/0 | 0.0704 | 94.22 | painted (finish pass 2026-10-30, task 294) |
| cat.png | 1024x1024 | rgb | 100/0/0 | 0.0681 | 64.1 | painted (finish pass 2026-10-30, task 294) |
| bone.png | 1536x1024 | rgb | 100/0/0 | 0.0798 | 36.8 | painted |
| cow.png | 1024x1024 | rgb | 100/0/0 | 0.0233 | 66.33 | painted (finish pass 2026-10-30, task 294) |
| wolf.png | 1254x1254 | rgb | 100/0/0 | 0.0291 | 106.2 | painted |
| duck.png | 1024x1024 | rgb | 100/0/0 | 0.1113 | 52.67 | painted (finish pass 2026-10-30, task 294) |
| fish.png | 1024x1024 | rgb | 100/0/0 | 0.0403 | 63.38 | painted (finish pass 2026-10-30, task 294) |
| caterpillar.png | 1448x1086 | rgb | 100/0/0 | 0.0171 | 107.6 | painted |
| star.png | 1024x1024 | rgb | 100/0/0 | 0.0161 | 68.7 | raster-emoji art, resampled (task 292) |
| egg.png | 1024x1024 | rgb | 100/0/0 | 0.0164 | 40.14 | painted (approved iteration 3, 2026-10-30, task 294) |
| water-drop.png | 1024x1024 | rgb | 100/0/0 | 0.0117 | 49.2 | painted (iteration 2, 2026-10-22) |
| apple.png | 1024x1024 | rgb | 100/0/0 | 0.0217 | 118.16 | painted (finish pass 2026-10-30, task 294) |
| banana.png | 1024x1024 | rgb | 100/0/0 | 0.0812 | 32.61 | painted (approved 2026-10-25, food batch 1) |
| strawberry.png | 1024x1024 | rgb | 100/0/0 | 0.0129 | 90.11 | painted (approved 2026-10-25, food batch 1) |
| grapes.png | 1024x1024 | rgb | 100/0/0 | 0.0125 | 80.35 | painted (approved 2026-10-25, food batch 1) |
| orange.png | 1024x1024 | rgb | 100/0/0 | 0.0526 | 102.83 | painted (approved 2026-10-25, food batch 1) |
| pear.png | 1024x1024 | rgb | 100/0/0 | 0.0071 | 67.71 | painted (approved 2026-10-25, food batch 1) |
| watermelon.png | 1024x1024 | rgb | 100/0/0 | 0.011 | 39.66 | painted (approved 2026-10-25, food batch 1) |
| carrot.png | 1024x1024 | rgb | 100/0/0 | 0.0363 | 38.7 | painted (approved 2026-10-25, food batch 1) |
| apple-green.png | 1024x1024 | rgb | 100/0/0 | 0.0156 | 72.47 | painted (approved 2026-10-25, food batch 1) |
| cheese.png | 1024x1024 | rgb | 100/0/0 | 0.0774 | 40.19 | painted (approved 2026-10-25, food batch 1, iteration 2: dropped star ref) |
| seedling.png | 1024x1024 | rgb | 100/0/0 | 0.0136 | 29.73 | painted (approved 2026-10-25, sequencing batch) |
| leaves.png | 1024x1024 | rgb | 100/0/0 | 0.0155 | 50.35 | painted (approved 2026-10-25, sequencing batch) |
| tree.png | 1024x1024 | rgb | 100/0/0 | 0.0171 | 93.69 | painted (approved 2026-10-25, sequencing batch) |
| zebra.png | 1024x1024 | rgb | 100/0/0 | 0.0185 | 98.62 | painted (approved 2026-10-25, animals batch) |
| giraffe.png | 1024x1024 | rgb | 100/0/0 | 0.4155 | 58.67 | painted (approved 2026-10-25, animals batch) |
| deer.png | 1024x1024 | rgb | 100/0/0 | 0.0215 | 65.07 | painted (approved 2026-10-25, animals batch) |
| squirrel.png | 1024x1024 | rgb | 100/0/0 | 0.1326 | 98.06 | painted (approved 2026-10-25, animals batch) |
| turkey.png | 1024x1024 | rgb | 100/0/0 | 0.0204 | 143.44 | painted (approved 2026-10-25, animals batch, iteration 2: dropped rooster ref) |
| flamingo.png | 1024x1024 | rgb | 100/0/0 | 0.0207 | 26.21 | painted (approved 2026-10-25, animals batch) |
| rabbit.png | 1024x1024 | rgb | 100/0/0 | 0.0194 | 81.18 | painted (approved 2026-10-25, animals batch) |
| mouse.png | 1024x1024 | rgb | 100/0/0 | 0.0141 | 62.07 | painted (approved 2026-10-25, animals batch, iteration 2: dropped squirrel ref) |
| penguin.png | 1024x1024 | rgb | 100/0/0 | 0.0226 | 65.22 | painted (approved 2026-10-25, animals batch) |
| owl.png | 1024x1024 | rgb | 100/0/0 | 0.0224 | 85.74 | painted (approved 2026-10-25, animals batch; kept iteration 1 with big golden eyes) |
| bat.png | 1024x1024 | rgb | 100/0/0 | 0.0159 | 114.72 | painted (approved 2026-10-25, animals batch, iteration 4: mouse+fox+bone refs, mouse-like face + claws) |
| monkey.png | 1024x1024 | rgb | 100/0/0 | 0.0238 | 97.23 | painted (approved 2026-10-25, animals batch) |
| flower.png | 1024x1024 | rgb | 100/0/0 | 0.0226 | 29.92 | painted (approved 2026-10-25, objects batch; replaces prior pending flower.png) |
| house.png | 1024x1024 | rgb | 100/0/0 | 0.0214 | 45.02 | painted (approved 2026-10-25, objects batch) |
| pawprint.png | 1024x1024 | rgb | 100/0/0 | 0.0234 | 77.78 | painted (approved 2026-10-25, objects batch) |
| drum.png | 1024x1024 | rgb | 100/0/0 | 0.0201 | 81.01 | painted (approved 2026-10-25, objects batch) |
| pickaxe.png | 1024x1024 | rgb | 100/0/0 | 0.0187 | 48.27 | painted (approved 2026-10-25, objects batch, iteration 7: subject refs from two real pickaxe photos) |
| student.png | 1024x1024 | rgb | 100/0/0 | 0.0203 | 67.89 | painted (approved 2026-10-25, objects batch) |
| screen.png | 1024x1024 | rgb | 100/0/0 | 0.0115 | 41.6 | painted (approved 2026-10-25, objects batch) |
| needle.png | 1024x1024 | rgb | 100/0/0 | 0.0106 | 13.58 | painted (approved 2026-10-25, objects batch, iteration 2: thinner) |
| nose.png | 1024x1024 | rgb | 100/0/0 | 0.0224 | 44.5 | painted (approved 2026-10-25, objects batch, iteration 4: subject refs from two real nose photos) |
| eye.png | 1024x1024 | rgb | 100/0/0 | 0.0232 | 55.99 | painted (approved 2026-10-25, objects batch) |
| ear.png | 1024x1024 | rgb | 100/0/0 | 0.0169 | 33.93 | painted (approved 2026-10-25, objects batch) |
| helicopter.png | 1024x1024 | rgb | 100/0/0 | 0.0126 | 44.76 | painted (approved 2026-10-25, objects batch) |
| car.png | 1024x1024 | rgb | 100/0/0 | 0.0158 | 82.64 | painted (approved 2026-10-25, objects batch; subject ref `driving-car.png`, style refs `helicopter.png` + `screen.png`) |
| acorn.png | 1086x1448 | rgb | 100/0/0 | 0.0620 | 122.93 | painted (candidate, technical QA measured 2026-10-25; visual review pending) |
| butterfly.png | 1448x1086 | rgb | 100/0/0 | 0.1420 | 80.09 | painted (candidate, technical QA measured 2026-10-25; visual review pending) |
| mushroom.png | 1086x1448 | rgb | 100/0/0 | 0.0776 | 106.47 | painted (candidate, technical QA measured 2026-10-25; visual review pending) |
| soap.png | 1448x1086 | rgb | 100/0/0 | 0.6671 | 25.92 | painted (candidate, technical QA measured 2026-10-25; visual review pending) |
| sunflower.png | 1086x1448 | rgb | 100/0/0 | 0.0234 | 124.72 | painted (candidate, technical QA measured 2026-10-25; visual review pending) |
| pig-nose.png | 1024x1024 | rgb | 100/0/0 | 0.0093 | 36.7 | painted (approved 2026-10-25, objects batch) |
| pig.png | 1024x1024 | rgba | 0/83/17 | 0.0059 | 163.5 | painted (resampled, task 292) |
| sailboat.png | 1024x1024 | rgb | 100/0/0 | 0.6871 | 50.34 | painted (approved 2026-10-25, objects batch) |
| sweater.png | 1024x1024 | rgb | 100/0/0 | 0.0113 | 101.25 | painted (approved 2026-10-25, objects batch) |
| hat.png | 1024x1024 | rgb | 100/0/0 | 0.6907 | 91.88 | painted (approved 2026-10-25, objects batch) |
| tractor.png | 1024x1024 | rgb | 100/0/0 | 0.0465 | 111.85 | painted (approved 2026-10-25, objects batch, red retry) |
| rocket.png | 1024x1024 | rgb | 100/0/0 | 0.6768 | 62.5 | painted (approved 2026-10-25, objects batch) |
| planet.png | 1024x1024 | rgb | 100/0/0 | 0.3019 | 65.1 | painted (approved 2026-10-25, objects batch) |
| astronaut.png | 1024x1024 | rgb | 100/0/0 | 0.1591 | 58.92 | painted (approved 2026-10-25, objects batch) |
| snowman.png | 1024x1024 | rgb | 100/0/0 | 0.0634 | 40.91 | painted (approved 2026-10-25, objects batch) |
| sled.png | 1024x1024 | rgb | 100/0/0 | 0.0137 | 81.72 | painted (approved 2026-10-26, objects batch) |
| birthday-cake.png | 1024x1024 | rgb | 100/0/0 | 0.0602 | 52.5 | painted (approved 2026-10-26, objects batch) |
| balloons.png | 1024x1024 | rgb | 100/0/0 | 0.661 | 47.79 | painted (approved 2026-10-26, objects batch) |
| season-leaf.png | 1024x1024 | rgb | 100/0/0 | 0.698 | 95.34 | painted (approved 2026-10-26, objects batch; two-reference retry) |
| shell.png | 1024x1024 | rgb | 100/0/0 | 0.6028 | 39.7 | painted (approved 2026-10-26, objects batch) |
| gem.png | 1024x1024 | rgb | 100/0/0 | 0.0115 | 47.46 | painted (approved 2026-10-26, objects batch) |
| moon.png | 1024x1024 | rgb | 100/0/0 | 0.5837 | 64.53 | painted (approved 2026-10-29, full moon with craters, yellow-grey iteration 3) |
| telescope.png | 1024x1024 | rgb | 100/0/0 | 0.6727 | 59.74 | painted (approved 2026-10-29, iteration 2) |
| ice-cube.png | 1024x1024 | rgb | 100/0/0 | 0.6594 | 38.48 | painted (approved 2026-10-29, iteration 1) |
| ball.png | 1024x1024 | rgb | 100/0/0 | 0.011 | 39.94 | painted (approved 2026-10-29, iteration 1) |
| comet.png | 1024x1024 | rgb | 100/0/0 | 0.6713 | 28.33 | painted (approved 2026-10-29, iteration 3) |
| pine-tree.png | 1024x1024 | rgb | 100/0/0 | 0.6633 | 162.02 | painted (approved 2026-10-29, iteration 3) |
| surfboard.png | 1024x1024 | rgb | 100/0/0 | 0.6759 | 14.92 | painted (approved 2026-10-29, iteration 1; low small-size contrast noted) |
| mountain.png | 1024x1024 | rgb | 100/0/0 | 0.6595 | 103.05 | painted (approved 2026-10-29, iteration 3; one body, couple of peaks) |
| beach-umbrella.png | 1024x1024 | rgb | 100/0/0 | 0.3345 | 39.14 | painted (approved 2026-10-29, iteration 2; no bottom handle, tilted) |
| wave.png | 1024x1024 | rgb | 100/0/0 | 0.6681 | 67.14 | painted (approved 2026-10-29, iteration 1) |
| spaceship.png | 1024x1024 | rgb | 100/0/0 | 0.5714 | 63.4 | painted (approved 2026-10-29, iteration 1) |
| skis.png | 1024x1024 | rgb | 100/0/0 | 0.0298 | 53.41 | painted (finish pass 2026-10-30, task 294) |
| skier.png | 1024x1024 | rgb | 100/0/0 | 0.0211 | 83.5 | painted (approved 2026-10-29, iteration 3; one ski per foot, two poles) |
| evergreen-lantern.png | 1024x1024 | rgb | 100/0/0 | 0.0327 | 93.43 | painted (approved 2026-10-29, iteration 3; family style, visible burning candle) |
| grass.png | 1024x1024 | rgb | 100/0/0 | 0.0016 | 69.21 | painted (approved 2026-10-29, iteration 4; short thin blades) |
| celebration.png | 1024x1024 | rgb | 100/0/0 | 0.6942 | 31.02 | painted (approved 2026-10-29, iteration 3; brass trumpet with confetti) |
| meteor.png | 1024x1024 | rgb | 100/0/0 | 0.6608 | 100.16 | painted (approved 2026-10-29, iteration 3; irregular cratered gray rock) |
| night-sky.png | 1024x1024 | rgb | 100/0/0 | 0.0139 | 67.28 | painted (approved 2026-10-29, iteration 3; dark black night) |
| puddle.png | 1024x1024 | rgb | 100/0/0 | 0.0129 | 37.25 | painted (approved 2026-10-29, iteration 3; puddle feel) |
| card-stack.png | 1024x1024 | rgb | 100/0/0 | 0.0086 | 60.19 | painted (approved 2026-10-29, iteration 3; playing-cards style stack) |
| playing-cards.png | 1024x1024 | rgb | 100/0/0 | 0.0249 | 71.15 | painted (approved 2026-10-29, iteration 1) |
| snowflake.png | 1024x1024 | rgb | 100/0/0 | 0.6595 | 25.07 | painted (approved 2026-10-29, iteration 1) |
| rock.png | 1024x1024 | rgb | 100/0/0 | 0.5744 | 128.22 | painted (approved 2026-10-29, iteration 1) |
| road-barrier.png | 1024x1024 | rgb | 100/0/0 | 0.6722 | 58.96 | painted (approved 2026-10-29, iteration 1) |
| galaxy.png | 1024x1024 | rgb | 100/0/0 | 0.0129 | 65.53 | painted (approved 2026-10-29, iteration 1) |
| season-leaf.png | 1024x1024 | rgb | 100/0/0 | 0.2525 | 90.54 | painted (approved 2026-10-29; reused for object-seasons-leaf) |
| butterfly.png | 1448x1086 | rgb | 100/0/0 | 0.142 | 80.09 | painted (approved 2026-10-29, iteration 1) |
| puzzle-piece.png | 1024x1024 | rgb | 100/0/0 | 0.6648 | 79.32 | painted (approved 2026-10-29, iteration 2; one colour, tilted 3D) |
| sun.png | 1024x1024 | rgb | 100/0/0 | 0.0533 | 37.5 | painted (approved 2026-10-29, iteration 2; corona) |
| sunrise.png | 1024x1024 | rgb | 100/0/0 | 0.061 | 63.46 | painted (approved 2026-10-29, iteration 2; meadow, no star) |
| sunset.png | 1024x1024 | rgb | 100/0/0 | 0.0191 | 66.19 | painted (approved 2026-10-29, iteration 2; low mountains) |
| pickaxe.png | 1024x1024 | rgb | 100/0/0 | 0.0187 | 48.27 | painted (approved 2026-10-29, reverted to previous version) |
| season-leaf.png | 1024x1024 | rgb | 100/0/0 | 0.698 | 95.34 | painted (approved 2026-10-29, reverted to previous version) |
| shell.png | 1024x1024 | rgb | 100/0/0 | 0.6028 | 39.7 | painted (approved 2026-10-29, reverted to previous version) |
| basket.png | 1024x1024 | rgb | 100/0/0 | 0.6732 | 75.75 | painted (approved 2026-10-29, iteration 1) |
| bell.png | 1024x1024 | rgb | 100/0/0 | 0.061 | 33.51 | painted (approved 2026-10-29, iteration 1) |
| cards-pattern.png | 1024x1024 | rgb | 100/0/0 | 0.0879 | 40.81 | painted (approved 2026-10-29, iteration 1) |
| clock.png | 1024x1024 | rgb | 100/0/0 | 0.3072 | 64.49 | painted (approved 2026-10-29, iteration 1) |
| compass.png | 1024x1024 | rgb | 100/0/0 | 0.633 | 63.8 | painted (approved 2026-10-29, iteration 1) |
| drum.png | 1024x1024 | rgb | 100/0/0 | 0.0216 | 76.4 | painted (approved 2026-10-29, iteration 1) |
| medal.png | 1024x1024 | rgb | 100/0/0 | 0.0757 | 75.88 | painted (finish pass 2026-10-30, task 294) |
| notebook.png | 1024x1024 | rgb | 100/0/0 | 0.0279 | 72.45 | painted (finish pass 2026-10-30, task 294) |
| pencil.png | 1024x1024 | rgb | 100/0/0 | 0.1327 | 37.45 | painted (approved 2026-10-29, iteration 1) |
| rainbow.png | 1024x1024 | rgb | 100/0/0 | 0.0824 | 41.12 | painted (approved 2026-10-29, iteration 1) |
| school.png | 1024x1024 | rgb | 100/0/0 | 0.4168 | 44.96 | painted (approved 2026-10-29, iteration 1) |
| wrapped-candy.png | 1024x1024 | rgb | 100/0/0 | 0.6687 | 84.32 | painted (approved 2026-10-29, iteration 1) |
| volcano.png | 1024x1024 | rgb | 100/0/0 | 0.548 | 166.75 | painted (approved 2026-10-26, taller/more-lava retry) |
| cactus.png | 1024x1024 | rgb | 100/0/0 | 0.0089 | 60.11 | painted (approved 2026-10-26, desert batch) |
| parrot.png | 1024x1024 | rgb | 100/0/0 | 0.1234 | 128.63 | painted (approved 2026-10-29, Scarlet macaw, iteration 3) |
| satellite.png | 1024x1024 | rgb | 100/0/0 | 0.6591 | 117.22 | painted (approved 2026-10-29, iteration 2) |

Findings that still block the production step:

1. **No approved asset has a transparent background.** Every bundle PNG is fully opaque
   (corners alpha 255). `Reference/star.png` carries an alpha channel but never uses it.
2. **`pig.png` is the odd one out**: it has an alpha channel, yet only 0.02% of its pixels are
   fully opaque and 22% are semi-transparent — the subject is washed out edge to edge and will
   look faded once composited. It needs a fresh alpha cut-out.
3. `bundle/bear.png` was pixel-identical to the canonical bear (`Reference/bear.png`, 800x800)
   until task 292 resampled the bundle copy to 1024x1024; the canonical file in `Reference/`
   stays the style anchor.
4. Every bundle file is now at least 1024 px on its long side. The seven raster-emoji files
   (165-305 px until task 292) were resampled to 1024x1024 without redrawing them; they still
   show emoji-style art rather than the painted family, so they stay excluded from the
   automatic reference pick.
5. `bone.png` has the lowest small-size contrast (36.8) and `chick.png` the second lowest (58.9)
   — pale subjects on pale paper, so both need a check at real card size.
6. `sheep.png`, `caterpillar.png` and `chick.png` (added 2026-10-21) follow the same pattern as
   the rest of the painted family: opaque, no alpha channel, same cream paper background.
7. **`palette-match` is hypersensitive to the background tone and must not be read as a style
   score.** It is a 4-bit-per-channel histogram intersection over the whole frame, and the flat
   paper is roughly 80% of the frame, so a ~10-unit shift in the paper's green channel moves the
   whole background mass into a different bin. `bird.png` scores 0.0152 against the bear while
   its paper (corners 243.3/239.5/231.8) sits inside the family range (251.8-254.3 / 249.5-254 /
   237-254); against the sheep it scores 0.3157, the highest of all references. Use the paper
   tone, the subject colour and the subject coverage instead:

   | file | paper (corners) | subject mean RGB | subject coverage |
   |---|---|---|---|
   | bird.png (iteration 2) | 247.5/244.3/234.8 | 180.1/175.5/164.1 | 16.2% |
   | rooster.png (approved) | 246.8/243.3/236.5 | 163.7/121.9/97.6 | 27.2% |
   | water-drop.png (approved, iteration 2) | 247.5/238.3/226.8 | 148.6/199.5/225.4 | 19.6% |
   | egg.png (candidate, iteration 2) | 241.3/238.8/231.3 | 219.2/193.8/167.0 | 16.8% |
   | bone.png (approved object exemplar) | 249.3/239.0/219.5 | 236.7/197.0/146.9 | 16.5% |
   | chicken.png | 253.3/250.5/238.3 | 239.0/182.3/127.0 | 23.8% |
   | chick.png | 252.8/252.5/239.0 | 249.4/213.7/118.5 | 23.7% |
   | sheep.png | 253.0/251.3/237.0 | 237.4/202.0/157.7 | 30.9% |
   | bear.png (canonical) | 247.0/246.0/244.0 | 218.3/166.4/98.5 | 33.1% |

8. **A pale subject needs a legibility check before it is handed over.** `egg.png` iteration 1
   measured a 64 px legibility proxy of **21.0** — the lowest value in the bundle, and the whole
   card was nearly blank, because a cream shell on cream paper has almost no tonal range. It was
   re-briefed (a shell a clear step deeper than the paper, medium warm-brown speckles instead of
   faint light ones, a deeper tan shaded side) and iteration 2 measures **38.8**, just above
   `bone.png` (36.8); the subject coverage rose from 8.8% to 16.8%, exactly the `bone.png` value.
   Measure the 64 px proxy for every pale subject, not just the coloured ones. The next object
   candidate, `water-drop.png`, was measured the same way: iteration 1 read as a cool **grey**
   (subject 164.0/172.2/178.1 — the blue only 14 units above the red) and the user asked for
   "more blue", so iteration 2 states the blue explicitly and bans grey-blue / slate / steel.
   Iteration 2 measures **148.6/199.5/225.4** (the blue 77 units above the red), paper
   247.5/238.3/226.8 back inside the family range, and a 64 px proxy of **49.2** — below the
   family band (55-125) because a light blue on cream paper is a small luminance step, and above
   the two pale-object exemplars (`bone.png` 36.8, `egg.png` 38.8). The user approved it.

9. **The references decide the form, not the words — and the shape can be sent as a reference.**
   A brief alone could not make the soap read as a bar: with warm references (bear, star, bone)
   it came out tan and lumpy, with the water drop in the set it came out peaked like a teardrop,
   and with no object reference it came out an amorphous blob. The fix is to send **the subject
   itself** as an image: `tools/asset_generate.js --subject-ref <file>` passes it as image 0 with
   the role *subject*, and the routing tells the model to copy that file's shape and colours while
   taking only the rendering style from the family references (paper tone, brushwork, one soft
   highlight, one shaded side, no face). **Rule for the next subjects: if the words cannot pin the
   form, send the form.** The soap render produced during those 2026-10-22 iterations was discarded
   at the user's request — the `soap.png` on `main` came from a later session — so only the
   technique and the flag were kept (task 291).

## Completion gate

This inventory is **not final for generation** until:
- canonical `game/` first-party JS/MJS/HTML/CSS/JSON files have been scanned for literal emoji/pictograph characters;
- dynamic emoji pools and per-world themes have been semantically checked against their actual render paths;
- shared/page-level emoji have been reviewed;
- duplicate concepts have been consolidated (including cow glyph variants and the repeated shell row);
- existing image assets and the excluded Explorer/Kitty/3D Racing areas have been checked;
- the user has approved which rows are to be illustrated, handled as SVG/CSS, or left unchanged.

## Little Explorer — World Environment (proposed, Phase 1 task 406)

Rows below are the Little Explorer world-redesign candidates extracted from the current WORLDS registry and render functions. The user authorized the 18 Task 429 terrain/pipe candidates for generation on 2026-11-07; generation is still blocked by quota and final preflight. No generated output is approved until it is inspected and explicitly accepted. Four additional prompt files are not in Task 429 and require a local WIP-bundle check before entering the queue. Other families remain proposed. Hero sprites and HUD remain out of scope. Scenes are opaque (game/assets/scenes/); glyphs are 512×512 alpha WebP (game/assets/art/).

| ID | Current glyph / visual | Confirmed source location(s) | Current purpose | Proposed treatment | Status |
|---|---|---|---|---|---|
| env-spring-bg | procedural sky/hills/clouds | `game/games/kitty-standalone.js` WORLDS[0] + `draw()` | Spring background | Opaque scene art (`game/assets/scenes/scene-spring.png`), parallax layers; current runtime is one horizontally tiled scene layer (parallax not implemented) | USER-APPROVED / TECHNICAL QA MEASURED — `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/little-explorer/scenes/scene-spring.png` (2048×592 opaque RGB, 798KB, sky-dominant horizontal strip, star.png style reference only); production destination `game/assets/scenes/scene-spring.png` |
| env-summer-bg | procedural sky/hills/clouds | `game/games/kitty-standalone.js` WORLDS[1] + `draw()` | Summer background | Opaque scene art (`game/assets/scenes/scene-summer.png`); current runtime is one horizontally tiled scene layer (parallax not implemented) | USER-APPROVED / TECHNICAL QA MEASURED — `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/little-explorer/scenes/scene-summer.png` (2048×592 opaque RGB, 1.45MB, warm golden sunset sky-dominant horizontal strip, star.png style reference only); production destination `game/assets/scenes/scene-summer.png` |
| env-autumn-bg | procedural sky/hills/clouds/stars | `game/games/kitty-standalone.js` WORLDS[2] + `draw()` | Autumn background | Opaque scene art (`game/assets/scenes/scene-autumn.png`), night variant; current runtime is one horizontally tiled scene layer (parallax not implemented) | USER-APPROVED / TECHNICAL QA MEASURED — `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/little-explorer/scenes/scene-autumn.png` (2048×592 opaque RGB, 1.64MB, deep muted night sky with faint stars/haze, star.png style reference only); production destination `game/assets/scenes/scene-autumn.png` |
| env-winter-bg | procedural sky/hills/clouds | `game/games/kitty-standalone.js` WORLDS[3] + `draw()` | Winter background | Opaque scene art (`game/assets/scenes/scene-winter-explorer.png`); current runtime is one horizontally tiled scene layer (parallax not implemented) | USER-APPROVED / TECHNICAL QA MEASURED — `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/little-explorer/scenes/scene-winter-explorer.png` (2048×592 opaque RGB, 1.17MB, cool blue-white winter sky, star.png style reference only; filename suffix -explorer avoids clash with existing 1024x1024 scene-winter.png used by animal_puzzle.js); production destination `game/assets/scenes/scene-winter-explorer.png` |
| env-underground-bg | procedural sky/hills + rock ceiling | `game/games/kitty-standalone.js` WORLDS[4] + `draw()` | Underground background | Opaque scene art (`game/assets/scenes/scene-underground.png`); current runtime is one horizontally tiled scene layer (parallax not implemented) | USER-APPROVED / TECHNICAL QA MEASURED — `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/little-explorer/scenes/scene-underground.png` (2048×592 opaque RGB, 1.74MB, subterranean earth brown, no sky visible, star.png style reference only); production destination `game/assets/scenes/scene-underground.png` |
| env-cave-bg | procedural sky/hills/stars + rock ceiling | `game/games/kitty-standalone.js` WORLDS[5] + `draw()` | Cave background | Opaque scene art (`game/assets/scenes/scene-cave.png`); current runtime is one horizontally tiled scene layer (parallax not implemented) | USER-APPROVED / TECHNICAL QA MEASURED — `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/little-explorer/scenes/scene-cave.png` (2048×592 opaque RGB, 1.56MB, cool cave-grey subterranean, no sky visible, star.png style reference only); production destination `game/assets/scenes/scene-cave.png` |
| env-water-bg | procedural sky/hills | `game/games/kitty-standalone.js` WORLDS[6] + `draw()` | Water background | Opaque scene art (`game/assets/scenes/scene-water.png`); current runtime is one horizontally tiled scene layer (parallax not implemented) | USER-APPROVED / TECHNICAL QA MEASURED — `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/little-explorer/scenes/scene-water.png` (2048×592 opaque RGB, 908KB, deep aquatic blue, star.png style reference only); production destination `game/assets/scenes/scene-water.png` |
| env-savanna-bg | procedural sky/hills/clouds | `game/games/kitty-standalone.js` WORLDS[7] + `draw()` | Savanna background | Opaque scene art (`game/assets/scenes/scene-savanna.png`); current runtime is one horizontally tiled scene layer (parallax not implemented) | USER-APPROVED / TECHNICAL QA MEASURED — `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/little-explorer/scenes/scene-savanna.png` (2048×592 opaque RGB, 1.77MB, warm golden grassland, star.png style reference only); production destination `game/assets/scenes/scene-savanna.png` |
| env-japan-bg | procedural sky/hills/clouds | `game/games/kitty-standalone.js` WORLDS[8] + `draw()` | Japan background | Opaque scene art (`game/assets/scenes/scene-japan.png`); current runtime is one horizontally tiled scene layer (parallax not implemented) | USER-APPROVED / TECHNICAL QA MEASURED — `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/little-explorer/scenes/scene-japan.png` (2048×592 opaque RGB, 1.53MB, soft cherry-pink, star.png style reference only); production destination `game/assets/scenes/scene-japan.png` |
| env-northpole-bg | procedural sky/hills/clouds | `game/games/kitty-standalone.js` WORLDS[9] + `draw()` | North Pole background | Opaque scene art (`game/assets/scenes/scene-northpole.png`); current runtime is one horizontally tiled scene layer (parallax not implemented) | USER-APPROVED / TECHNICAL QA MEASURED — `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/little-explorer/scenes/scene-northpole.png` (2048×592 opaque RGB, 1.03MB, cool polar ice, star.png style reference only); production destination `game/assets/scenes/scene-northpole.png` |
| env-egypt-bg | procedural sky/hills/clouds | `game/games/kitty-standalone.js` WORLDS[10] + `draw()` | Egypt background | Opaque scene art (`game/assets/scenes/scene-egypt.png`); current runtime is one horizontally tiled scene layer (parallax not implemented) | USER-APPROVED / TECHNICAL QA MEASURED — `resources/General_reviews/Asset_Generation/assets_work_in_progress_bundle/little-explorer/scenes/scene-egypt.png` (2048×592 opaque RGB, 943KB, warm sandstone desert, star.png style reference only); production destination `game/assets/scenes/scene-egypt.png` |
| env-terrain-family | ground/floats/stairs fill + stitch | `game/games/kitty-standalone.js` `platforms` build + `draw()` static platforms | All worlds terrain | Transparent glyph tile family (top/side, corner/end-cap variants) per world palette | USER-AUTHORIZED — 8 terrain prompts normalized; local WIP/duplicate preflight pending; quota-blocked |
| env-platform-family | moving-platform fill + stitch | `game/games/kitty-standalone.js` `movingPlatforms` + `draw()` | All worlds platforms | Transparent glyph family distinct from background | PROPOSED |
| env-pipe-family | pipe spawner | `game/games/kitty-standalone.js` `pipes` + `draw()` pipes | All worlds entrances | World-themed transparent glyph, clear emergence point, collision-preserving | USER-AUTHORIZED — 10 pipe prompts normalized; local WIP/duplicate preflight pending; quota-blocked |
| terrain-spring-top | procedural spring ground/floats/stairs | WORLDS[0].grounds/floats/stairs; static-platform draw pass | spring top/side terrain tile | 512×512 real-alpha WebP; horizontally tileable; preserve collision geometry | USER-AUTHORIZED — PROMPT FORMAT READY; local WIP/duplicate preflight pending; Cloudflare quota-blocked |
| terrain-autumn-top | procedural autumn ground/floats/stairs | WORLDS[2].grounds/floats/stairs; static-platform draw pass | autumn top/side terrain tile | 512×512 real-alpha WebP; horizontally tileable; preserve collision geometry | USER-AUTHORIZED — PROMPT FORMAT READY; local WIP/duplicate preflight pending; Cloudflare quota-blocked |
| terrain-winter-top | procedural winter ground/floats/stairs | WORLDS[3].grounds/floats/stairs; static-platform draw pass | winter top/side terrain tile | 512×512 real-alpha WebP; horizontally tileable; preserve collision geometry | USER-AUTHORIZED — PROMPT FORMAT READY; local WIP/duplicate preflight pending; Cloudflare quota-blocked |
| terrain-underground-top | procedural underground ground/floats/stairs | WORLDS[4].grounds/floats/stairs; static-platform draw pass | underground top/side terrain tile | 512×512 real-alpha WebP; horizontally tileable; preserve collision geometry | USER-AUTHORIZED — PROMPT FORMAT READY; local WIP/duplicate preflight pending; Cloudflare quota-blocked |
| terrain-cave-top | procedural cave ground/floats/stairs | WORLDS[5].grounds/floats/stairs; static-platform draw pass | cave top/side terrain tile | 512×512 real-alpha WebP; horizontally tileable; preserve collision geometry | USER-AUTHORIZED — PROMPT FORMAT READY; local WIP/duplicate preflight pending; Cloudflare quota-blocked |
| terrain-japan-top | procedural japan ground/floats/stairs | WORLDS[8].grounds/floats/stairs; static-platform draw pass | japan top/side terrain tile | 512×512 real-alpha WebP; horizontally tileable; preserve collision geometry | USER-AUTHORIZED — PROMPT FORMAT READY; local WIP/duplicate preflight pending; Cloudflare quota-blocked |
| terrain-northpole-top | procedural northpole ground/floats/stairs | WORLDS[9].grounds/floats/stairs; static-platform draw pass | northpole top/side terrain tile | 512×512 real-alpha WebP; horizontally tileable; preserve collision geometry | USER-AUTHORIZED — PROMPT FORMAT READY; local WIP/duplicate preflight pending; Cloudflare quota-blocked |
| terrain-egypt-top | procedural egypt ground/floats/stairs | WORLDS[10].grounds/floats/stairs; static-platform draw pass | egypt top/side terrain tile | 512×512 real-alpha WebP; horizontally tileable; preserve collision geometry | USER-AUTHORIZED — PROMPT FORMAT READY; local WIP/duplicate preflight pending; Cloudflare quota-blocked |
| pipe-spring | procedural spring enemy-spawn pipe | WORLDS[0].pipes; pipe draw pass | spring enemy entrance | 512×512 real-alpha WebP; vertical side-on silhouette with top lip; preserve spawn/collision geometry | USER-AUTHORIZED — PROMPT FORMAT READY; local WIP/duplicate preflight pending; Cloudflare quota-blocked |
| pipe-summer | procedural summer enemy-spawn pipe | WORLDS[1].pipes; pipe draw pass | summer enemy entrance | 512×512 real-alpha WebP; vertical side-on silhouette with top lip; preserve spawn/collision geometry | USER-AUTHORIZED — PROMPT FORMAT READY; local WIP/duplicate preflight pending; Cloudflare quota-blocked |
| pipe-autumn | procedural autumn enemy-spawn pipe | WORLDS[2].pipes; pipe draw pass | autumn enemy entrance | 512×512 real-alpha WebP; vertical side-on silhouette with top lip; preserve spawn/collision geometry | USER-AUTHORIZED — PROMPT FORMAT READY; local WIP/duplicate preflight pending; Cloudflare quota-blocked |
| pipe-winter | procedural winter enemy-spawn pipe | WORLDS[3].pipes; pipe draw pass | winter enemy entrance | 512×512 real-alpha WebP; vertical side-on silhouette with top lip; preserve spawn/collision geometry | USER-AUTHORIZED — PROMPT FORMAT READY; local WIP/duplicate preflight pending; Cloudflare quota-blocked |
| pipe-underground | procedural underground enemy-spawn pipe | WORLDS[4].pipes; pipe draw pass | underground enemy entrance | 512×512 real-alpha WebP; vertical side-on silhouette with top lip; preserve spawn/collision geometry | USER-AUTHORIZED — PROMPT FORMAT READY; local WIP/duplicate preflight pending; Cloudflare quota-blocked |
| pipe-cave | procedural cave enemy-spawn pipe | WORLDS[5].pipes; pipe draw pass | cave enemy entrance | 512×512 real-alpha WebP; vertical side-on silhouette with top lip; preserve spawn/collision geometry | USER-AUTHORIZED — PROMPT FORMAT READY; local WIP/duplicate preflight pending; Cloudflare quota-blocked |
| pipe-water | procedural water enemy-spawn pipe | WORLDS[6].pipes; pipe draw pass | water enemy entrance | 512×512 real-alpha WebP; vertical side-on silhouette with top lip; preserve spawn/collision geometry | USER-AUTHORIZED — PROMPT FORMAT READY; local WIP/duplicate preflight pending; Cloudflare quota-blocked |
| pipe-savanna | procedural savanna enemy-spawn pipe | WORLDS[7].pipes; pipe draw pass | savanna enemy entrance | 512×512 real-alpha WebP; vertical side-on silhouette with top lip; preserve spawn/collision geometry | USER-AUTHORIZED — PROMPT FORMAT READY; local WIP/duplicate preflight pending; Cloudflare quota-blocked |
| pipe-northpole | procedural northpole enemy-spawn pipe | WORLDS[9].pipes; pipe draw pass | northpole enemy entrance | 512×512 real-alpha WebP; vertical side-on silhouette with top lip; preserve spawn/collision geometry | USER-AUTHORIZED — PROMPT FORMAT READY; local WIP/duplicate preflight pending; Cloudflare quota-blocked |
| pipe-egypt | procedural egypt enemy-spawn pipe | WORLDS[10].pipes; pipe draw pass | egypt enemy entrance | 512×512 real-alpha WebP; vertical side-on silhouette with top lip; preserve spawn/collision geometry | USER-AUTHORIZED — PROMPT FORMAT READY; local WIP/duplicate preflight pending; Cloudflare quota-blocked |
| env-enemy-mouse | procedural pop-out mouse | drawEnemy('mouse') | Spring/Summer/Autumn/Winter pipe enemy | Reuse approved mouse.webp through drawExplorerArt('🐭'); keep procedural fallback and gameplay unchanged | INTEGRATED — approved asset reused |
| env-enemy-mole | procedural pop-out mole | `drawEnemy('mole')` | Underground pipe enemy | Transparent glyph | PROPOSED |
| env-enemy-bat | procedural pop-out bat | drawEnemy('bat') | Cave pipe enemy | Reuse approved bat.webp through drawExplorerArt('🦇'); keep procedural fallback | INTEGRATED — approved asset reused |
| env-enemy-piranha | procedural pop-out piranha | `drawEnemy('piranha')` | Water pipe enemy | Transparent glyph | PROPOSED |
| env-enemy-snake | procedural pop-out snake | `drawEnemy('snake')` | Savanna pipe enemy | Transparent glyph | PROPOSED |
| env-enemy-oni | procedural pop-out oni | `drawEnemy('oni')` | Japan pipe enemy | Transparent glyph | PROPOSED |
| env-enemy-penguin | procedural pop-out penguin | drawEnemy('penguin') | North Pole pipe enemy | Reuse approved penguin.webp through drawExplorerArt('🐧'); keep procedural fallback | INTEGRATED — approved asset reused |
| env-enemy-scorpion | procedural pop-out scorpion | `drawEnemy('scorpion')` | Egypt pipe enemy | Transparent glyph | PROPOSED |
| env-walker-ladybug | procedural walker | drawWalker('ladybug') | Spring ground walker | Existing animal-ladybug.webp is only CANDIDATE in the global inventory; do not reuse until approved | CANDIDATE — not approved for Explorer reuse |
| env-walker-bee | procedural walker | `drawWalker('bee')` | Summer ground walker | Transparent glyph ≤48 px | PROPOSED |
| env-walker-hedgehog | procedural walker | `drawWalker('hedgehog')` | Autumn ground walker | Transparent glyph ≤48 px | PROPOSED |
| env-walker-snowman | procedural walker | drawWalker('snowman') | Winter ground walker | Reuse approved snowman.webp through drawExplorerArt('⛄'); align feet without changing collision | INTEGRATED — approved asset reused |
| env-walker-worm | procedural walker | `drawWalker('worm')` | Underground ground walker | Transparent glyph ≤48 px | PROPOSED |
| env-walker-spider | procedural walker | `drawWalker('spider')` | Cave ground walker | Transparent glyph ≤48 px | PROPOSED |
| env-walker-crab | procedural walker | drawWalker('crab') | Water ground walker | Reuse approved animal-crab.webp through drawExplorerArt('🦀'); visual foot anchor adjusted only | INTEGRATED — approved asset reused |
| env-walker-meerkat | procedural walker | `drawWalker('meerkat')` | Savanna ground walker | Transparent glyph ≤48 px | PROPOSED |
| env-walker-panda | procedural walker | `drawWalker('panda')` | Japan ground walker | Transparent glyph ≤48 px | PROPOSED |
| env-walker-seal | procedural walker | `drawWalker('seal')` | North Pole ground walker | Transparent glyph ≤48 px | PROPOSED |
| env-walker-scarab | procedural walker | `drawWalker('scarab')` | Egypt ground walker | Transparent glyph ≤48 px | PROPOSED |
| env-hazard-water | water gradient + 🐟 | `drawPitHazards('water')` | Spring/Summer/Japan pits | Retain procedural gradient; 🐟 via existing fish glyph | INTEGRATED (task 458) — painted body strip `game/assets/ui/pits/pit-water.webp` (800×200 WebP, 9 KB, generated 1024×1024 RGB → hue-guarded 4:1 crop of the surface band) tiled at native scale across the pit; the flat gradient/fillRect stays the load fallback and the ripple/bubble/fish animation stays procedural |
| env-hazard-lava | lava gradient + bubbles | `drawPitHazards('lava')` | Underground/Cave pits | Retain procedural gradient | INTEGRATED (task 458) — painted body strip `game/assets/ui/pits/pit-lava.webp` (800×200 WebP, 14 KB) DERIVED from the water strip by a luminance→molten-ramp remap (the generator would not produce a full-bleed lava field: three attempts all framed cream and the crop guard rejected them); gradient fallback + bubble animation unchanged |
| env-hazard-spikes | spikes triangles | `drawPitHazards('spikes')` | Autumn/Winter/Water/Savanna/NorthPole/Egypt pits | Retain procedural, preserve collision bounds | INTEGRATED (task 458) → RETIRED (task 460) → RE-ADDED (task 461) — painted strip `game/assets/ui/pits/pit-spikes.webp` (800×200 WebP, 24 KB, v4 near-black field with painted spikes, no depth shading) is the body now; the dark trench + crisp procedural triangles (58±10 px) remain the load fallback. Hue/dark edge guard passes (dark edges, 1844 light px in-game). |
| env-collectible-strawberry | 🍓 on coin | `WORLDS[0].collectible` + `draw()` coins | Spring collectible | Reuse existing strawberry glyph where scale fits | INTEGRATED — existing approved ART_REGISTRY asset drawn by Art.draw; no new generation required |
| env-collectible-watermelon | 🍉 on coin | `WORLDS[1].collectible` | Summer collectible | Existing watermelon glyph | INTEGRATED — existing approved ART_REGISTRY asset drawn by Art.draw; no new generation required |
| env-collectible-apple | 🍎 on coin | `WORLDS[2].collectible` | Autumn collectible | Existing apple glyph | INTEGRATED — existing approved ART_REGISTRY asset drawn by Art.draw; no new generation required |
| env-collectible-carrot | 🥕 on coin | `WORLDS[3].collectible` | Winter collectible | Existing carrot glyph | INTEGRATED — existing approved ART_REGISTRY asset drawn by Art.draw; no new generation required |
| env-collectible-mushroom | 🍄 on coin | `WORLDS[4].collectible` | Underground collectible | Existing mushroom glyph | INTEGRATED — existing approved ART_REGISTRY asset drawn by Art.draw; no new generation required |
| env-collectible-grapes | 🍇 on coin | `WORLDS[5].collectible` | Cave collectible | Existing grapes glyph | INTEGRATED — existing approved ART_REGISTRY asset drawn by Art.draw; no new generation required |
| env-collectible-shell | 🐚 on coin | `WORLDS[6].collectible` | Water collectible | Existing shell glyph | INTEGRATED — existing approved ART_REGISTRY asset drawn by Art.draw; no new generation required |
| env-collectible-banana | 🍌 on coin | `WORLDS[7].collectible` | Savanna collectible | Existing banana glyph | INTEGRATED — existing approved ART_REGISTRY asset drawn by Art.draw; no new generation required |
| env-collectible-rice-ball | 🍙 on coin | `WORLDS[8].collectible` | Japan collectible | Existing food-rice-ball glyph | INTEGRATED — existing approved ART_REGISTRY asset drawn by Art.draw; no new generation required |
| env-collectible-gift | 🎁 on coin | `WORLDS[9].collectible` | North Pole collectible | Existing object-gift glyph | INTEGRATED — existing approved ART_REGISTRY asset drawn by Art.draw; no new generation required |
| env-collectible-palm-tree | 🌴 on coin | `WORLDS[10].collectible` | Egypt collectible | Existing palm-tree glyph | INTEGRATED — existing approved ART_REGISTRY asset drawn by Art.draw; no new generation required |
| env-goal-house | house building | drawGoal('house') | Spring/Summer/Autumn/Winter goal | Reuse approved house.webp for all four seasons (task 458 removed the Spring-only exception); the remaining world goals still await distinct art | INTEGRATED — all four seasons draw `goal-house` (user decision, task 458) |
| env-goal-mine | mine arch | `drawGoal('mine')` | Underground goal | Transparent glyph goal landmark | PROPOSED — structure remains procedural; existing pickaxe glyph is already used as detail |
| env-goal-cave | cave arch | `drawGoal('cave')` | Cave goal | Transparent glyph goal landmark | PROPOSED — structure remains procedural; existing sparkle glyph is already used as detail |
| env-goal-arch | arch | `drawGoal('arch')` | (unused) goal | Transparent glyph goal landmark | UNUSED — no generation required unless this goal becomes active |
| env-goal-hut | hut | `drawGoal('hut')` | Savanna goal | Transparent glyph goal landmark | PROPOSED |
| env-goal-torii | torii | `drawGoal('torii')` | Japan goal | Transparent glyph goal landmark | PROPOSED |
| env-goal-igloo | igloo | `drawGoal('igloo')` | North Pole goal | Transparent glyph goal landmark | PROPOSED |
| env-goal-pyramid | pyramid | `drawGoal('pyramid')` | Egypt goal | Transparent glyph goal landmark | PROPOSED |
| env-goal-submarine | submarine | `drawGoal('submarine')` | Water goal | Transparent glyph goal landmark | PROPOSED |

### Little Explorer UI-kit surfaces (task 458, 2026-11-17)

These are screen-space surfaces, not glyphs: they live in `game/assets/ui/` and are never drawn through `Art.draw()`. All letters, icons and arrows stay crisp DOM/SVG (`STYLE_BIBLE.md` §12/§17); the kit paints surfaces only.

| ID | Asset | Render site | Status |
|---|---|---|---|
| ui-world-thumbs | `game/assets/ui/world-thumbs/world-<scene>.png` ×11 (400×116 RGB PNG, 729 KB total) | `buildWorldsMenu()` `<img class="w-thumb">` in `explorer.html` | INTEGRATED — one thumbnail per world, downscaled from that world's own approved scene (no new generation, no scene edit); paper card frame + Serbian name are DOM |
| ui-pit-water | `game/assets/ui/pits/pit-water.webp` | `drawPitHazards('water')` via `pitStripPainted()` | INTEGRATED — 800×200, 9 KB, body paint only; tiled at native scale + depth gradient + bank shadow; ripple/bubble/fish stay procedural |
| ui-pit-lava | `game/assets/ui/pits/pit-lava.webp` | `drawPitHazards('lava')` | INTEGRATED — 800×200, 14 KB, DERIVED from the water strip (deterministic molten ramp, not generated); bubble animation stays procedural |
| ui-pit-spikes | `game/assets/ui/pits/pit-spikes.webp` | `drawPitHazards('spikes')` | INTEGRATED (task 461) — 800×200, 24 KB, near-black field with painted spikes; no depth shading; dark trench + procedural triangles are the load fallback |


## Production corrections — task 358 (2026-11-04, OpenCode/Big Pickle)

The 2026-10-31 cutout pass (task 296) produced 155 real 512x512 alpha WebPs. Six files added later
(tasks 350/351, commits `3a64237` / `487c1aa` / `4301b13`) skipped that pass: they were **opaque rgb24
PNGs renamed to `.webp`**, so the "TECHNICAL QA MEASURED" status on their rows was never true for alpha.
Corrected here, verified with `tools/asset_qa.js` and the new `tools/asset_cutout.js`:

| file | was | now |
|---|---|---|
| `crab.webp` | PNG 1024², rgb24, 0% alpha, 0.90 MB | deleted — `🦀` renders `animal-crab.webp` (512², 57% transparent) |
| `octopus.webp` | PNG 1024², rgb24, 0% alpha, 1.20 MB | deleted — `🐙` renders `animal-octopus.webp` (512², 51% transparent) |
| `shark.webp` | PNG 1024², rgb24, 0% alpha, 1.26 MB | re-cut: 512² WebP, 74% transparent, 11 KB |
| `sun.webp` | PNG 1024², rgb24, 0% alpha, 1.02 MB | re-cut: 512² WebP, 43% transparent, 11 KB |
| `sunrise.webp` | PNG 1024², rgb24, 0% alpha, full-bleed scene, 1.73 MB | moved to `game/assets/scenes/sunrise.png` (true extension, deliberately opaque) |
| `sunset.webp` | PNG 1024², rgb24, 0% alpha, full-bleed scene, 1.47 MB | moved to `game/assets/scenes/sunset.png` (true extension, deliberately opaque) |

Lesson recorded in `project/lessons/asset-generation.md`; the gate that prevents a repeat is
`tools/check_art.js` (task 360).


**Task 429 reconciliation note:** 18 candidates are user-authorized (8 terrain + 10 pipe), and all 18 prompt files now use the mandatory brief header and exact --- prompt --- marker. Local WIP/duplicate checks and final preflight remain pending. Four prompt files exist outside that list: terrain-summer-top, terrain-savanna-top, terrain-water-top, and pipe-japan. All 11 current worlds define ground and pipe data, but these four may already exist in the gitignored local WIP bundle. Verify the local bundle before generating or marking them complete. The separate moving-platform family remains proposed.

## Hub art refresh - Task 477 (2026-12-02, OpenCode/Big Pickle)

| File | Status | Notes |
|---|---|---|
| `game/assets/art/hub-little-explorer.webp` | INTEGRATED / OWNER-APPROVED | 512x512 transparent WebP. Cloudflare `@cf/black-forest-labs/flux-2-klein-4b`; subject `game/assets/images/explorer/05_jump_right.png`; style refs bear+star. |
| `game/assets/art/hub-fastcat.webp` | INTEGRATED / OWNER-APPROVED | 512x512 transparent WebP. Subject `game/assets/images/explorer_kitty/03_run_right.png`; style refs bear+star. |
| `game/assets/art/hub-cat-forest.webp` | INTEGRATED / OWNER-APPROVED | 512x512 transparent WebP. Subject from `game/assets/art/cat-forest-tabby.webp`; style refs bear+star; compact cat+woodland vignette. |
| `game/assets/art/hub-candy-match.webp` | INTEGRATED / OWNER-APPROVED | 512x512 transparent WebP. Final v4 composed deterministically (no Cloudflare) from existing `game/assets/art/cat.webp` and `game/assets/art/dog.webp` in 2x2 diagonal layout: cat,dog / dog,cat, per owner direction. |
| `game/assets/art/hub-racing3d.webp` | INTEGRATED / OWNER-APPROVED | 512x512 transparent WebP. Subject from local WebGL Racing 3D capture (heuristic crop); style refs bear+star. |

WIP candidates/cutouts/subjects/contact sheets in git-ignored `tools/.cache/regen/`. Old `hub-*.svg` files removed from game/docs; hub mappings updated in `game/index.html` and `tools/hub_smoke.js`.

