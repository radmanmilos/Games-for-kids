# Башта боја — product and technical plan

**Status:** Implemented and merged to `main` in PR #38 as app version 4.0.13. Automated evidence: CI run 50755628761 passed Fast, Water Sort logic/browser smoke, four-viewport visual review, screenshot writeback and Release QA. The extended Chromium/WebKit matrix was skipped. Physical Android-tablet and real-child playtests remain owner-run acceptance gates.

## 1. Product intent

Create an original, child-friendly liquid-sorting puzzle inspired by the broad mechanic of the reference water-sort game. It belongs in Петрин свет and should feel like part of its cozy, tactile garden world—not a reskinned copy.

- Child-facing name: Башта боја
- Registry id / route: water_sort / game-water-sort
- Audience: school-age children who can understand a simple sorting rule; not a toddler activity.
- Core promise: move little layers of coloured water between glass garden vases until each vase contains one colour.
- Short, calm, restartable puzzles. No timer, score pressure, lives, fail screen, currency, leaderboard, ads, purchases, tracking, analytics, account or network requirement.

## 2. Core play

Each vase has four liquid spaces. The child taps a vase to select it, then taps a destination vase.

A pour is allowed only when the source is not empty, the destination is not full, and the destination is empty or its top liquid layer matches the source's top colour. A move transfers as much of the source's contiguous top-colour group as fits. Tapping the selected source again deselects it. An invalid destination gives a quiet, non-punishing cue; it never removes progress or blocks the child.

A puzzle is complete when every non-empty vase is full and contains only one colour. The child can undo completed pours, restart the current puzzle from its original deterministic layout, and continue to the next puzzle after completion. No hint economy or paid/earned extra-vase mechanic is planned.

## 3. Progression and solvability

- First release: 12 deterministic stages, grouped into four gentle difficulty bands (3, 4, 5 and 6 colours).
- Liquid capacity stays at four units. Each colour has a stable visual identity.
- Each stage is generated from a solved arrangement using a seeded, reverse-legal pour sequence. The generator records the inverse move sequence and a logic test replays it to prove the generated board returns to the solved arrangement.
- Generation must produce a genuinely mixed starting board and retain two empty vases. It must never rely on Math.random() for a screenshot/test state.
- If a candidate scramble does not meet those invariants, regenerate deterministically with the next seed/attempt; do not ship an unsolved or already-solved board.
- Stage progression is sequential and forgiving. Store only the furthest completed stage/current stage locally; if storage is unavailable, the game remains fully playable in memory.

## 4. Visual direction and UX

### Identity

A quiet little glasshouse/garden: warm paper-cream surroundings, soft leaf/sage greens, sky blues, muted lilac and berry accents, with the liquid colours providing the main visual energy. Use the project's existing design tokens, rounded tactile controls and soft depth. Avoid a generic neon laboratory, harsh black UI, heavy gradients everywhere, or noisy decoration.

### Vases and liquid

- Vases are tall, transparent glass silhouettes with a clear rim, rounded base and subtle inner reflection.
- Liquid is visibly layered, with a small meniscus/highlight and gentle settling motion.
- The selected vase receives the shared Petrin Glow plus a clear lift/ring; destination affordance must be obvious without relying on colour alone.
- Completed vases receive a small, restrained garden flourish (e.g. a leaf/sparkle accent), not a full-screen reward barrage.
- Empty vases remain visually distinct from a missing/disabled control.

### Colour accessibility

Colour alone must never be the only way to identify a liquid. Each of the six stable palette entries also gets a distinct repeating pattern/mark (dots, stripes, waves, diamonds, stars and rings). Keep the pattern visible at phone scale and verify contrast against every liquid fill. Tube accessible labels describe position, selected state and liquid contents in Serbian.

### Layout and interaction

- Phone portrait, phone landscape, tablet portrait and tablet landscape are first-class layouts.
- Use a responsive vase grid (up to five columns, wrapping when needed); keep every vase and control inside the visible safe area.
- Large, comfortably spaced tap targets; no drag requirement. Native buttons provide keyboard and assistive-technology semantics.
- Use shared back/control components, audio feedback and praise vocabulary where appropriate.
- Respect prefers-reduced-motion; pouring must remain understandable without animation.
- All visible child-facing text and all speech must be Serbian Cyrillic/Serbian.

## 5. Architecture

Keep the runtime self-contained and offline-capable. No third-party runtime library and no runtime dependency on resources/ or tools/.

Planned files:
- game/pages/water_sort.html — standalone page, shared styles/scripts and game surface.
- game/games/water_sort.js — DOM rendering, tap interaction, feedback, undo/restart/next and save integration.
- game/games/water_sort-logic.js — pure deterministic board generation, pour rules, solved-state detection and state helpers; expose a browser global and a Node-testable module.
- game/data/serbian.js — child-facing title.
- game/data/app-registry.js — page, route, smoke and offline registration.
- game/index.html — Games sub-hub tile.
- tools/water_sort_logic_smoke.js — deterministic/solvability/rule regression checks.
- tools/water_sort_smoke.js — browser interaction, accessibility semantics and responsive geometry checks.
- tools/visual-states.json — deterministic INIT/PLAY/WIN screenshot states.
- project/games/water_sort.md — maintained game contract.
- resources/General_reviews/Screenshot_Review/ — standard four-viewport captures and table-of-contents entry, using the existing review battery.

The pure logic module is the source of truth for capacity, legal pours, generation and completion. The DOM layer must not duplicate those rules.

## 6. Data and privacy

Use one namespaced localStorage key with defensive parsing and an in-memory fallback. Save only the stage/progress needed to resume. Do not save personal information, device identifiers, analytics, play telemetry or network state. Keep compatible with the existing parent reset contract if it applies to this key.

## 7. Verification and definition of done

### Automated
- Pure logic tests: legal/illegal pours, capacity, top-group transfer, empty-source behavior, completion, undo snapshots, seeded determinism, mixed-board invariant, two-empty-vase invariant and replay of the recorded solution sequence.
- Browser smoke: page boots once, registry route/back navigation, initial board, tap-select/tap-pour, invalid move leaves board unchanged, undo, restart, stage completion/next, local save fallback, Serbian labels, no external requests, no console/runtime errors.
- Geometry checks: every vase and control is fully visible and hit-testable at 390×844, 844×390, 820×1180 and 1180×820.
- Run the repository's fast gate and affected game smoke; run release gate before final release readiness.
- Refresh the stable Screenshot_Review capture set and table of contents. Screenshots are evidence for review, not automatic visual approval.

### Human
- Review the four-viewport captures for clarity, visual consistency, clipping, colour/pattern distinction and calm feedback.
- Owner-run Android tablet check and real-child playtest remain separate acceptance gates; automation cannot substitute for them.

## 8. Scope boundaries

Not in the first release: extra vases, coins/rewards, stars/score, timers, lives, competitive modes, level maps, shops, cosmetics, external assets, network services, analytics, or a new shared framework. Add scope only if playtest evidence justifies it.

## 9. Implementation sequence

1. Pure logic + deterministic solvable stage generator and Node smoke.
2. Standalone page + vase rendering + tap-to-pour + undo/restart/next + save.
3. Registry/hub integration, browser smoke and route coverage.
4. Responsive/a11y polish, deterministic visual states and four-viewport screenshot review.
5. Sync docs/, rebuild offline artifacts only as required, run fast/affected/release gates, update game docs/task ledger/status, and merge the verified work to `main`.

Project constraints remain authoritative: AGENTS.md, project/PROCESS.md, project/DECISIONS.md and the existing offline/runtime conventions.

## Owner-approved expansion — 2026-12-19

The owner requested a substantially richer, more playful second evolution of Башта боја. The expanded direction is:
- 16 deterministic stages grouped into four visually distinct garden chapters.
- Atmospheric chapter scenery and more expressive liquid/glass animation, with lightweight local CSS decoration and no runtime asset/network dependency.
- A flower-goal vase on each chapter finale. It accepts only the designated colour; the generator must create and replay a legal solution under that exact rule.
- A free, non-punishing move hint with no currency, score or lives system.
- A progress trail and chapter-specific completion feedback.

The existing offline-first, child-safe, Serbian-Cyrillic, accessibility and local-only save principles remain unchanged. This is a scope expansion explicitly requested by the owner on 2026-12-19; implementation and validation status must be recorded separately from visual or human-playtest approval.


## Implemented follow-up — merged 2026-12-21 (PR #38)

The owner-approved visual quality follow-up is now implemented and merged:

- Five distinct vessel silhouettes: flower, amphora, bulb, crystal and lantern.
- More pronounced source lift/tilt and progressive curved stream drawing, with moving highlights/drops and a receiving-vessel reaction.
- Cat-shaped colour-locked goal vessel retained.
- Completing a colour vase grows a flower crown; a glowing firefly pollinator glides toward a legal next destination as a non-automatic hint. Puzzle rules are unchanged and reduced-motion preferences are respected.
- Deterministic BLOOM visual state added to the four-viewport screenshot battery; review captures and table of contents were refreshed.

**Evidence:** [CI run 50755628761](https://github.com/radmanmilos/Games-for-kids/actions/runs/50755628761) completed successfully. Fast, Water Sort logic/browser smoke, four-viewport visual review, screenshot writeback and Release QA passed. Extended Chromium/WebKit matrix was skipped. The PR workflow skipped deployment by design; post-merge publication is tracked separately. Owner-run Android-tablet and real-child playtests remain outstanding.
