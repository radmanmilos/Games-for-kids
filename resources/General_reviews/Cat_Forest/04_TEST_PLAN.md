# 04 — Test plan

The repo has no test framework: **validation is the headless-Chrome smoke battery in `tools/`**, plus read-only gates. This plan defines the Мачја шума smoke (`tools/cat_forest_smoke.js`), the philosophy guards, the commands, and the manual play-test protocol. Referenced from cards as *TP §n*.

## 1. Principles

1. **Deterministic.** Tests pause the game, `seed()` the RNG and `step(ms)` the clock through `window.__catForest`. No `sleep` as a synchronisation tool for game logic; poll for readiness and for CSS transitions to settle (the `sorting` smoke documents why).
2. **Read the code before asserting.** Each assertion is written against the code as it is now (repo rule). Never assert a literal that the registry owns (the stale-test failure mode in `tools/route_contract.js`).
3. **Reachability = inside the viewport AND hit-testable** (`elementFromPoint` at the centre), not merely `.click()`-able.
4. **Every guard has a negative test** that proves it can fail; negative tests restore from a copy, never `git checkout`/`stash`.
5. **Never claim a pass that did not run.** No Chrome → `UNVERIFIED — needs user run` + the command.

## 2. Harness conventions

```js
const { start, check, getFails } = require('./headless.js');
const { checkRouteWired } = require('./route_contract.js');
const STUB = `window.speech={speak:function(){window.__spoke=(window.__spoke||0)+1;},cancel:function(){}};
  window.audioBuses.play=function(){};window.audioBuses.speakWithDuck=function(t,cb){window.__spoke=(window.__spoke||0)+1;if(cb)cb();};
  window.celebrate=function(){}; true`;
const h = await start({ page:'/pages/cat_forest.html', tag:'cat-forest-smoke', width:1024, height:800 });
// ready: typeof window.startCatForest==='function' && !!window.__catForest
// then: await h.evalv(STUB); await h.evalv('__catForest.pause(true); __catForest.seed(1); true');
```
- State reads: `JSON.parse(await h.evalv('JSON.stringify(__catForest.state())'))`.
- Geometry helper (copy from `sorting_smoke.js`): `{inside, hit, w, h}` per element.
- Viewports: `start({... width, height})` per size: **1024×800**, **844×390**, **390×844**, **1280×800**.
- Copy the file header and the ending (summary + exit code) from `sorting_smoke.js`. Run: `node tools/cat_forest_smoke.js` (Node ≥ 22; `CHROME_PATH` optional).
- Wait for animations to settle with `el.getAnimations().every(a => a.playState !== 'running')` polling, never a fixed sleep.

## 3. Assertion catalog (grows by phase; each row = ≥ 1 `check()`)

### 3.1 Boot and wiring (CF-02)
- Booted: `startCatForest` + `__catForest` present; no console errors.
- `checkRouteWired('cat_forest','game-cat-forest','pages/cat_forest.html',{back:'cat-forest-back',start:'startCatForest'})`.
- Back button inside viewport and hit-testable.
- Static: neither `game/games/cat_forest.js` nor the page contains `fetch(`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `http://`, `https://` (allow `http://www.w3.org/2000/svg`).
- Negative: page copy without the back button → the check fails; restored.

### 3.2 Layout / geometry (CF-03)
At each viewport: 5 `.cf-treat`, 3 `.cf-plate`, `#cf-daynight`, `#cf-rain-btn` exist, are inside and hit-testable. Sizes (min of w/h): treats/plates ≥ 72 @1024×800 and ≥ 56 @844×390; toggles ≥ 56. No scroll (`scrollWidth ≤ innerWidth`, `scrollHeight ≤ innerHeight`). `document.body.innerText.trim() === ''` (no visible text) and every `aria-label` has no Latin letter (`/[A-Za-z]/`) — allow the id-like attributes only in `data-*`. All decorative layers have `aria-hidden="true"` and computed `pointer-events:none`. A `@media (prefers-reduced-motion: reduce)` rule exists in the page.

### 3.3 Engine (CF-04)
`step(1000)` → `clock` +1000 exactly (paused). Same seed → same `rand(5)`. Hidden page → clock frozen. Source has no `Date.now(`/`new Date(`. `state().config` equals the expected table (PS §6) kept in the smoke.

### 3.4 Placement (CF-05)
Select/deselect each treat (`aria-pressed`, `.cf-selected`). Select + tap plate 0 → plate `treat`; selection cleared; `arriveMs` within `[ARRIVE_MIN,ARRIVE_MAX]`. Tap empty plate with no selection → state unchanged + `.cf-hint` on tray. All plates busy + selection + tap → unchanged. Hook `place` ≡ tap path (snapshots equal). No failure vocabulary in strings/classes.

### 3.5 Picker (CF-06)
Seed 1, 2000 picks/treat: night cats never at day; `kralj` only at 3 plates; liked ≥ 2× unliked average; never null; never an occupied id; last-visitor halved; roster has 10 unique ids with valid `likes`.

### 3.6 Actors (CF-07)
Place → `step(ARRIVE_MAX+100)` → one cat `entering`. Step through the phases in order → node removed. Plate returns to `empty`. Fuzz 30 seeds × random placements: ≤ 3 cats, no duplicate ids. Cat box inside viewport during `sitting`/`eating`; tray and toggles still hit-testable under/around it. `met` gets each id once. No `setInterval` in source.

### 3.7 Gifts and decor (CF-08)
Gift appears at plate position after a visit; hit-testable. Tap → gift gone, `decor` +1. 6 uncollected → ≤ 5. 14 decor + 1 more → 14. With 14 decor all interactive elements still hit-testable at 1024×800 and 844×390. `innerText` has no digits.

### 3.8 Cuddle (CF-09)
Tap cat → hearts present; timers unchanged (`state().timers` identical except the clock); speech stub count: 2 taps in 1000 ms → 1, 1600 ms apart → 2; works in `entering` and `leaving`; no toast/text appears.

### 3.9 Rules and hint (CF-10)
`previewPick` with 2 filled plates never yields `kralj` (300 draws), with 3 filled yields it (seed 3); day never yields night cats; first spawned cat has weight ≥ 1.0 (30 seeds); idle hint after 10 s, max 3, suppressed by a treat on a plate, reset by a tap.

### 3.10 World (CF-11, CF-12)
Day/night: button toggles `state.time`, `data-time`, `aria-pressed`, glyph; cats on stage persist; night cats eligible (`previewPick`, 200 draws). Rain: toggles `weather`; drops ≤ 24 and only in `rain`. Reduced motion: emulate if the harness supports it (look for `Emulation.setEmulatedMedia` in `headless.js`), else static check that each `animation:` has a reduce override; cat walking still progresses under reduce.

### 3.11 Drag (CF-13) — D8 approved
Drag → free plate places (state == tap path); drag → ground returns, state unchanged, no error class; tap still selects; ghost removed. Copy the synthetic-pointer technique from the drag test in `sorting_smoke.js`.

### 3.12 Persistence and book (CF-14, CF-15)
Reload restores `met`/`decor`; corrupt/wrong-version/unknown-id/oversized data → clean boot; `localStorage.clear()` → fresh; `setItem` throwing → game still runs; only key `catForestSave` written. Book: empty = 🐾 only; N met → N cards; opening pauses the clock; focus moves to close and returns; `innerText` has no digits/Latin; sizes/hit-test pass.

## 4. Philosophy guards (CF-16 makes each one a permanent check with a negative test)

| Guard | How |
| --- | --- |
| No fail-state vocabulary | static scan of JS/HTML strings and class names for `грешка`, `изгуб`, `крај игре`, `game over`, `fail`, `lose`, `wrong` (comments included — keep the file clean) |
| No visible numbers/counters/timers | `innerText` has no digit after a full scenario (placing, visit, gift, book) |
| No visible text at all | `innerText.trim()===''` during play and with the book open |
| Cyrillic only for child-facing labels | `aria-label` and speech strings contain no Latin letters |
| No currency/XP/lock vocabulary | static scan: `coin`, `fish count`, `xp`, `level`, `lock`, `unlock`, `price`, `score`, `🔒` |
| No network/timer-API misuse | static scan (3.1) + no `setInterval`; `Date` absent from rule code |
| No new assets | the offline inventory diff (CF-18) contains only the page + script |
| Tap targets | sizes in 3.2 re-checked after every layout change |

## 5. Commands and environments

| Command | Env | When |
| --- | --- | --- |
| `node tools/cat_forest_smoke.js` | `[CHROME]` | every code card |
| `node tools/run_all.js --game cat_forest` / `--since HEAD` | `[CHROME]` | every code card |
| `node tools/check_fast.js` | `[NODE]` (hub smoke inside it may need Chrome — read its output) | every card |
| `node tools/check_docs.js` | `[NODE]` | when `.md` under `project/` or `tools/README.md` changed |
| `bash tools/sync-docs.sh` | `[NODE]` | whenever `game/` changed |
| `node tools/hub_smoke.js`, `short_landscape_audit.js`, `axe_check.js`, `touch_interruption_all.js`, `play_matrix.mjs`, `offline_smoke.mjs` | `[CHROME]` | CF-01, 03, 17, 18 |
| `node tools/check_release.js` | `[CHROME]` | CF-21 |

If an AI environment has no Chrome it still writes the test, runs the `[NODE]` parts, and lists the exact `[CHROME]` commands for the user.

## 6. Manual play-test protocol (CF-22) — real tablet, real child

Setup: the family tablet, installed PWA, volume at the child's normal level, an adult beside the child but not instructing. Observe silently first (2–3 minutes), then ask.

Watch for (note time and what happened, not interpretations):
1. Does the child tap a treat without prompting? A plate?
2. How long until the first successful placement?
3. Do they understand cats are "coming because of the food"?
4. Cuddle taps: delighted, indifferent, or repetitive?
5. Do they find and tap gifts? Do they notice the forest growing?
6. Do they discover ☀️/🌙 and 🌧️ unaided? Any distress at night mode or rain?
7. Mis-taps and frustration moments (any?). Fatigue: when do they leave?
8. Technical: dropped frames, late sounds, emoji rendering (🐈‍⬛, 🦁👑, 🐆), tap misses.

Log template (one per round):
```
Round N — date — child age — device
Observed (facts): …
Moments of delight: …
Moments of confusion/frustration: …
Technical issues: …
Questions answered (from PS/05 §2): …
Proposed changes (each with the evidence line above): …
```
Rules: change only `CF` constants/data/CSS from a round; anything bigger becomes a new card; record evidence → decision in `project/DECISIONS.md`.


## Task 493 regression cases

1. Cast fishing rod; wait for the bobber bite; set the hook, then make two paced reel pulls; exactly one fish is added to the fish bucket.
2. Tap before the bite and allow the bite window to pass; no fish is removed, no failure state appears, and another cast remains available.
3. Verify the fishing phase is driven by the deterministic game clock and freezes when the page is hidden/paused.
4. Tap the axe three times; exactly one wood is added to the visible pile. Repeat and verify no duplicate increments from one event.
5. Verify the home-furniture recipes use only their declared wood cost; no random keepsake is required and insufficient wood does not craft.
6. Craft furniture, leave the workshop, enter the house, place it, reload, and verify it remains.
7. Replace and remove placed furniture; the old item returns to storage and is never destroyed.
8. Enter the house with known cats; only met cats appear. Tap a cat near each furniture type and verify the appropriate rest/play/climb/watch feedback.
9. Verify home entry/exit and all anchors are inside and hit-testable at phone/tablet viewports.
10. Verify the sound/music toggle mutes SFX and music; first audio begins only after a user gesture; hidden-page pause stops soundtrack scheduling.
11. Verify reduced-motion mode removes non-essential movement while preserving clear fishing/chop feedback.
12. Verify existing catForestSave v3 migration and reset behaviour, plus catForestLife v1 validation/reset.
13. Verify offline inventory includes both home SVGs and the life extension and that docs/ mirrors game/ byte-identically.
14. Capture FISH_CAST, FISH_BITE, WOOD_CHOP, WORKSHOP_HOME, HOME and HOME_FURNISHED at all standard viewports and review for clipping, hierarchy, readability and overlap.


## Task 493 automated release evidence — 2026-12-22

- PR #39 final feature CI: run 51072065806, success; Cat Forest targeted smoke and fast gate passed.
- Main CI after merge: run 51097215755, success; Fast, all 42 smoke jobs, Offline E2E, accessibility report, registry/route/game-map negative controls, Cat Forest visual capture and Pages deployment all passed.
- Visual capture: 13 named states at four viewport classes (phone portrait, phone landscape, tablet portrait, tablet landscape), 52 state images plus four baseline images; TOC, capture manifest and provenance refreshed.
- CodeQL / Push on main: run 51099751900, success.
- Extended Chromium/WebKit matrix: skipped by workflow configuration. No local run, human screenshot approval, physical Android-tablet test or real-child playtest is claimed.


## Task 494 — interaction-level acceptance additions

1. Tap the visible fishing hotspot to cast; confirm rod movement and bobber anticipation. At the bite, tap once to set the hook, then complete three timed reel pulls 300–700 ms apart; confirm the three-step reel feedback and exactly one fish. An immediate repeat must be ignored; a pause over 2.2 seconds restarts reel progress without losing the hooked fish.
2. Miss the bite; confirm no resource is lost and a new cast is available. After a catch, confirm the fish is visibly represented inside the bucket.
3. Tap the visible wood hotspot with approximately 300–700 ms between swings. Three valid swings should produce exactly one log in the visible chopped-log pile. Too-fast repeats must not advance the rhythm; a pause longer than 1.65 seconds resets progress without penalty.
4. Open the home with two met cats; confirm both appear as full-body illustrated sprites. Also verify tabby, black-cat and lion variants render when those cats are met. Advance the deterministic clock and verify their rendered positions change. Tap a cat with furniture present and verify it walks toward the relevant item.
5. Craft a furniture item with enough wood and no keepsake; verify the item can be crafted and keepsakes remain unchanged. Place, remove and replace furniture; verify persistence.
6. Verify sound toggle, reduced-motion CSS, all four viewport layouts, offline manifests and runtime/docs byte identity.
7. Exercise recipe cards as visible controls: insufficient wood disables the card; sufficient wood enables it; the displayed cost contains only the actual wood requirement and no keepsake symbol.
8. Verify cat position changes in the rendered DOM after deterministic time advances, and that tapping a cat moves it toward placed furniture. Verify home furniture anchors are re-rendered after portrait/landscape rotation.
9. Capture and review FISH_CAST, FISH_BITE and FISH_REEL at all four standard viewports; ensure the rod, bobber, reel progress and touch target remain legible and do not overlap.

These automated checks are necessary but do not replace human screenshot review, real tablet interaction or child playtesting.

10. Verify the fishing rod's line visibly reaches the bobber at phone/tablet portrait and landscape sizes; ensure the line remains readable during casting and reeling.
13. Verify the fishing line is a curved local SVG path that remains connected to the float through cast, bite, reel and catch states; no remote asset is required.
14. With three discovered cats, verify they are distributed across the room rather than clustered at one edge. With six cats, verify all sprites remain visible, separated and hit-testable at phone/tablet portrait and landscape sizes.
15. With all six furniture types placed, advance the deterministic clock and verify each cat approaches its assigned item, then performs the appropriate rest, climb, play, watch, curious or cozy idle response before roaming again.
16. Verify the larger furniture scale and six anchor positions do not clip, cover the exit, obscure the room controls or overlap one another at all four screenshot viewports.
17. Verify the longer 32-step melody advances after the first gesture, stays local/offline, and stops when sound is muted or the page is hidden.
18. With six discovered cats and no furniture, verify portrait uses a staggered two-row floor layout and landscape uses a spaced row; all six cat hit targets and rendered cat artworks must remain inside the room, separated and hit-testable at 320×568, 390×844, 844×390, 1024×800 and 1280×800; tablet-sized art must be more legible without overlap. Verify idle roaming visibly moves without leaving the floor band.
19. Open the six-item home-furniture recipe panel at all five viewports; verify every card is fully visible, the panel stays inside the viewport and no recipe row is clipped or requires internal scrolling.
11. Verify each wood swing shows the axe overlay, the overlay clears after the impact animation, and reduced-motion mode keeps the cue static without hiding it.
12. Enter the home with six discovered cats; verify all six local full-body sprites remain separated, inside the room and hit-testable in portrait and landscape. Confirm fewer than six cats do not use the compact crowded layout.
