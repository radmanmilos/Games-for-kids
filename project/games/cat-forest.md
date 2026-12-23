# 🐱 Мачја шума (Cat Forest)

**Current implementation:** expanded village, pond, woodland, workshop and cat diary (task 467).
**Runtime:** offline-only; no external libraries, network requests, ads, purchases, currency or pressure mechanics.

## Product rules

- Calm, cozy, forgiving experience for young children. No coins, gems, XP, levels, locks, score, visible counters, timers, fail states, offline earnings or notifications.
- Essential interactions work with simple taps and forgiving touch targets. No essential instruction is delivered only through sound.
- All child-facing visible text, accessible labels and speech are Serbian Cyrillic.
- Day/night and rain are optional settings; they do not change rewards or progression.
- Cats remain friendly and safe. The child may explore, gather, craft, decorate, feed and revisit without losing collected items.

## Runtime files

- Engine: `game/games/cat_forest.js` (`window.startCatForest`, deterministic `window.__catForest` test hook)
- Cozy-life extension: `game/games/cat_forest_life.js` (`window.__catForestLife` test hook)
- Page: `game/pages/cat_forest.html`
- Scene illustrations: village, pond, woodland, workshop and the landscape/portrait home interior SVGs in `game/assets/scenes/`
- Registry: `game/data/app-registry.js` (`cat_forest`, offline/toddler)
- Smoke: `tools/cat_forest_smoke.js`
- Deterministic visual states: `tools/visual-states.json` (original village/scene states plus `FISH_CAST`, `FISH_BITE`, `FISH_LINE`, `FISH_REEL`, `WOOD_CHOP`, `WOOD_RHYTHM`, `WORKSHOP_HOME`, `HOME`, `HOME_FURNISHED`, `HOME_CATS_ACTIVE`)
- Review battery: `resources/General_reviews/Screenshot_Review/`
- Product/visual decisions: `project/DECISIONS.md`, `resources/General_reviews/Cat_Forest/`

## Scenes and interactions

### Village

- Three feeding bowls are authored as viewBox points in `FEED_ANCHORS` (landscape x = 680 / 805 / 930, y = 714; portrait x = 300 / 450 / 600, y = 948). `measure()` projects them through the scene image's centered `object-fit:cover` crop, so they stay on the illustrated porch at every viewport.
- Cats visit, eat, rest and leave gifts. Feeding consumes one gathered fish when the cat begins eating.
- Four fixed decoration anchors (`DECOR_ANCHORS`) sit at the garden edges. An empty anchor accepts the selected crafted item; tapping a placed item with no selection returns it to storage. Replacing an occupied anchor returns the previous decoration to storage; nothing is destroyed.
- The village is the default scene. The scene navigation gives direct access to the pond, woodland, workshop and diary. On short landscape screens the treat tray moves to the top centre so it cannot cover the porch bowls; the authored bowl anchors stay put.

### Pond

- `#cf-fishing-spot` is a rod-and-bobber activity, not a fish tap. Cast, wait for the bobber bite, tap once to set the hook, then complete three timed reel pulls. Too-fast taps are ignored; a pause longer than 2.2 seconds gently restarts reel progress without losing the hooked fish.
- Rod movement, bobber anticipation, bite feedback and three large reel pips communicate the sequence. Missing the bite is harmless.
- `#cf-fish-basket` is visually a bucket; successful catches appear as fish sprites inside it. No numeric count is displayed.
- Fish are consumed once when a cat begins eating, not when a treat is merely placed.

### Woodland

- `#cf-gather-spot` is an axe-chopping interaction. Three swings spaced in a forgiving rhythm produce one log; too-fast taps do not advance progress and a long pause resets the three-swing sequence without penalty.
- `#cf-wood-basket` reads as a chopped-log pile with visible log sprites, not a generic basket. No numeric count is displayed.

### Workshop

- The original six garden-decoration recipes (`RECIPES`) remain visible and use their declared wood plus keepsake costs. They place decorative items at the four garden anchors; replacing/removing a decoration returns it to storage.
- A separate home-furnishing panel offers six purposeful items (`HOME_RECIPES`): soft bed, cat tree, toy basket, window seat, keepsake shelf and warm lamp. These home recipes consume only their visible wood cost; random keepsake availability never blocks a home-furniture choice.
- Crafted home furniture enters a storage tray and can be placed at one of six interior anchors. Removing/replacing a piece returns it to storage; no crafted item is destroyed.

### Home interior

- The cottage opens a separate illustrated home with landscape and portrait compositions. Only met cats appear, using matching full-body local sprites (cat, tabby, black-cat, tiger, leopard and lion variants) at a readable scale.
- Cats gently idle, wander and approach placed furniture. After reaching an item they visibly rest on the bed, climb the tree, play with toys, watch at the window, investigate the keepsake shelf or settle beside the warm lamp. Tapping a cat still triggers a friendly greeting; movement is animated rather than teleporting.
- Six furniture anchors are authored separately for portrait and landscape layouts. Rotating while the home is open re-renders the room, furniture and cat positions against the matching artwork.

### Cat diary

- The diary is an overlay, not a fifth world scene.
- It shows discovered cats only: large portrait, visible Serbian Cyrillic name, a short fact, favourite place and favourite treat indicators.
- No unseen-cat silhouettes, empty slots for undiscovered cats, completion totals, percentages or visit-count hearts are shown.
- Tapping a discovered cat card still offers the gentle cuddle interaction.

## Visual system and responsive UI

- Four separate local SVG scene illustrations are loaded by `SCENE_ART` into `#cf-scene-bg`; dedicated portrait compositions are selected when the viewport is taller than it is wide. The home adds a matching landscape/portrait interior pair and a cohesive six-symbol furniture illustration sheet. This avoids cropping the main scene subjects on phones while retaining the wider diorama framing on landscape devices. The candidate scenes use the approved warm wood, cream, terracotta, sage and dusty-blue palette, layered silhouettes and a subtle paper-grain/wash treatment.
- The scene image is an actual `img` element (not a CSS-only background) so loading can be awaited by screenshot capture and is included in the offline inventory.
- Scene navigation is a persistent bottom row. At `max-height:440px` in landscape the treat tray moves to the top centre and the nav bar passes taps through except on its buttons, so the porch bowls stay hit-testable. Day/night and rain remain separate top-right controls. Scene-specific return-to-village buttons appear in the pond, woodland and workshop.
- Inventory is represented by a fish bucket, a chopped-log pile and a keepsake basket with short visual samples, not long horizontal rows of tiny icons.
- Reduced-motion mode removes non-essential movement and transitions while preserving every interaction and its feedback.

## Tunable data

The engine owns the only source of tunables and data:
- `CF`: timing, touch thresholds, visitor/gift limits, animation and particle budgets.
- `TREATS`: five feeding treats.
- `CATS`: ten cat definitions; each includes a Serbian Cyrillic name, short diary fact and favourite place.
- `GIFTS`: five keepsake types.
- `RECIPES`: six garden-decoration wood + keepsake recipes.
- `HOME_RECIPES`: six wood-only furniture recipes.
- `HOME_CAT_ART`: local full-body cat sprite mapping for all ten cat identities.
- `HOME_ANCHORS` / `HOME_ANCHORS_PORTRAIT`: six interior furniture positions per orientation.
- `FEED_ANCHORS`: three feeding points in the landscape/portrait SVG viewBoxes.
- `DECOR_ANCHORS`: four fixed garden decoration positions.
- `SCENES` / `SCENE_ART`: four navigable world scenes and their local SVG paths.

## Persistence: `catForestSave` schema v3

The current save is:

```js
{
  v: 3,
  met: [/* discovered cat ids */],
  resources: { fish, wood },
  keepsakes: [/* cat-gift emoji */],
  crafted: [{ id, e }],
  placedDecorations: [{ id, e, s }],
  scene,
  settings: { time, weather },
  visitCounts,
  metTimes
}
```

- Gathered fish and wood, collected keepsakes, crafted inventory, placed decorations, selected scene and day/weather settings persist.
- Cat positions, active visits, plate contents, transient selection, selected recipe and selected crafted item remain transient.
- The code that existed immediately before this overhaul already wrote a live v2 save. Therefore the expanded format uses **v3**, rather than reusing v2 and misreading existing data.
- Live v2 saves migrate to v3: discovered cats and fish/wood resources are preserved; up to four old decorations are assigned to fixed anchors; overflow decorations are moved into crafted storage. Existing v2 data is not silently discarded.
- The older v1 base-game save is intentionally discarded on this full-overhaul version bump, as explicitly approved in the 2026-11-26 expansion decision.
- Invalid JSON and unknown versions safely start fresh. Storage failures never block play.
- Parent reset clears the existing local storage key.

## Test hook

The base test hook is not used by runtime gameplay. It exposes deterministic controls including `seed`, `pause`, `step`, `place`, `setResources`, `selectRecipe`, `craftNow`, `selectCrafted`, `placeCrafted`, `removeDecoration`, `setScene`, `setMet`, `setTime`, `setWeather` and `reset`. The additive `window.__catForestLife` hook exposes controlled fishing/reeling, chopping, home entry, recipe, furniture placement and sound state for browser smoke; actual gameplay is driven through the visible controls.

The cat-visit timing guard remains important: a cat is in the `sitting` phase only for a short interval, so smoke and screenshot hooks must poll for the named phase instead of using a fixed long step.

## Verification and release status

- Targeted smoke: `node tools/run_all.js cat_forest_smoke.js` (the runner supplies Chrome boot-crash retries).
- Fast project gate: `node tools/check_fast.js` (includes syntax, registry, generated-artifact and offline-inventory checks).
- Release gate: `node tools/run_all.js offline_smoke.mjs --concurrency 1` plus the configured Cat Forest smoke matrix.
- Historical task-493 screenshot capture: main CI run 51097215755 captured 13 named states at phone portrait, phone landscape, tablet portrait and tablet landscape. The 52 state images plus four baseline captures, TOC, manifest and provenance are committed in `resources/General_reviews/Screenshot_Review/`.
- Automated screenshot capture does not equal human visual approval. Task 494 expands the Cat Forest visual battery to 17 states across the same four viewport classes, including FISH_REEL and the resource containers. Current PR visual capture/review and Chromium/WebKit matrix must pass before merge; manual tablet interaction and child playtesting remain owner checks.


## Cozy-life expansion — task 493 (2026-12-22, app version 4.0.14)

The owner approved a substantial quality pass that expands the existing four-space village into a lived-in home experience.

- **Fishing:** a rod-and-reel loop replaces one-tap collection. Cast, watch the bobber, set the hook at the bite, then watch for three visible fish-tug cues and time each reel pull into a generous window shown by bobber motion and progress pips. Early taps do not advance progress; a missed tug simply returns with another cue, without losing the hooked fish. Missing the bite simply resets the attempt; no fish/resource is lost and there is no countdown or failure state.
- **Wood:** the woodland uses a friendly axe interaction. Three satisfying swings chop and add one log to the visible woodpile. No dangerous or realistic injury depiction.
- **Storage:** the pond basket is visually a fish bucket; the woodland basket reads as stacked chopped logs. Counts remain hidden.
- **Home:** the village cottage door opens a separate illustrated interior. Cats already met outdoors can visit inside using their matching full-body local art (cat, tabby, black-cat, tiger, leopard and lion variants) at a readable scale. Cats have gentle idle/walk/play motion. The home has six orientation-specific furniture placement anchors and a reversible crafted-item tray.
- **Purposeful furniture:** the workshop adds a home-furnishing collection: a soft bed, cat tree, toy basket, window seat, keepsake shelf and warm lamp. Cats move to placed furniture and show a matching rest/play/climb/watch response when tapped. Replacing/removing furniture returns it to storage.
- **Soundscape:** synthesized, local Web Audio effects cover casting, bite, catch, chopping, gathering, crafting, placement, navigation and cat interactions. A gentle looping pentatonic melody starts after the first real gesture. A visible sound/music toggle mutes all game audio; no remote media or new audio dependency is used.

### Runtime additions
- game/games/cat_forest_life.js — additive extension for the fishing/wood loops, home furniture, interior cats and audio.
- game/assets/scenes/cat-forest-home.svg and cat-forest-home-portrait.svg — original landscape and portrait home-interior illustrations.
- game/assets/scenes/cat-forest-home-furniture.svg — six cohesive illustrated furniture symbols used by the interior placement layer.
- game/pages/cat_forest.html loads the extension after the shared audio buses and before main.js.
- The extension uses the existing __catForest hook for resources/cat data and stores only its new furniture/audio preferences under catForestLife v1. Existing catForestSave v3 data remains intact. The parent reset path is wired through the Cat Forest reset hook.

### Validation additions
- Deterministic visual states: FISH_CAST, FISH_BITE, FISH_REEL, WOOD_CHOP, WORKSHOP_HOME, HOME, HOME_FURNISHED (plus the original village/scene states).
- Cat Forest smoke now checks the bite window/catch, three-swing wood gathering, met cats inside the home, and craft/place flow.
- Offline inventory and docs mirror include the new module and both home illustrations.
- Automated CI and visual capture are still required before release/merge; physical tablet and child playtest remain separate owner checks.


## Quality correction — task 494 (in progress, 2026-12-23)

The first owner play-test found the 4.0.14 experience disappointing. This is a product-quality correction, not an acceptance of the earlier feature implementation.

- Fishing now uses a set-hook step followed by three **timed fish-tug cues**. Each cue is visibly shown on the bobber and progress rail; early taps do not count, missed cues repeat without penalty, and the fish is landed only after three correctly timed pulls.
- The home interior now has six orientation-specific anchors, larger furniture silhouettes and clear floor space reserved for crafted objects rather than duplicating built-in beds, shelves and plants in the background illustration.
- The visual battery's HOME_FURNISHED state now places all six furniture types. The browser smoke checks the six anchors, minimum rendered furniture size, visible tug cue, too-early reel rejection and missed-cue recovery.
- Runtime/docs module and SVG mirrors and both offline manifests are synchronized. Candidate app version: 4.0.17.
- Current verification is pending on the final branch head. No human visual approval, physical tablet test or real-child playtest is claimed.

## Release 4.0.14 verification — task 493 (2026-12-22)

- PR #39 merged to main: `3aacdf6eec497b388fd86caf8c675ca63c6c7d29`.
- Main CI run 51097215755 passed Fast, all 42 smoke jobs, Offline E2E, accessibility, registry/route/game-map negative guards, Cat Forest visual capture and GitHub Pages deployment.
- CodeQL / Push on main run 51099751900 passed on screenshot commit `dd083d94dc79570882b1b7e6aa282d0f8e182720`.
- Extended Chromium/WebKit matrix was skipped. No local test run, physical Android-tablet test, real-child playtest or human screenshot approval is claimed.


## Task 494 — quality rebuild (in progress, 2026-12-22)

The first owner play-test found the task-493 result disappointing. A quality rebuild is in progress: a three-pull fishing reel, rhythm-based axe chopping, an illustrated fish bucket and chopped-log pile, full-body met-cat sprites, autonomous home-cat motion, portrait-specific furniture anchors and clear wood-only home crafting. The current polish pass adds a visible rod-to-bobber line, an animated axe overlay with timed impact cleanup, and a responsive layout for up to six discovered cats. The 17-state/four-viewport visual battery includes FISH_REEL. The extended Chromium/WebKit matrix is enabled for this quality PR. See `resources/General_reviews/Cat_Forest/PROGRESS.md` and task 494. Do not treat implementation as accepted until the new UI-level tests and visual review pass.
