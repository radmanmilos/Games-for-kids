# 🎨 Coloring

Moved verbatim from `README.md` (2026-10-13 refactor). Keep this file current when the game's behaviour changes; the README only links here.

Purpose:

Encourage fine motor control and color recognition with tap-to-fill scenes.

Gameplay:

- A reference thumbnail shows the finished image ("✨ Color it like this!").
- Pick a color from the 6×2 palette grid (with spoken color name).
- Tap the outline regions of an SVG animal scene to fill them.
- A next-skip button (➡) lets the child jump to the next animal at any time.
- When every region matches the reference, celebrate, play the animal's real sound, and auto-advance to the next animal.
- Scenes: Dog, Cat, Cow, Lion, Elephant, Frog, Pig, Duck, Fox, Sheep, Horse, Chicken.

Educational goals:

- Colors
- Fine motor skills
- Observation (matching to reference)

---

Refactoring note (task 250, 2026-10-16): restarting during the completion transition cancels pending scene/reward timers and invalidates callbacks from the previous round, preventing stale work from changing the restarted scene.

Palette sizing (task 387, 2026-11-06): one `--swatch: clamp(48px, 9vmin, 72px)` token now feeds both the palette grid tracks and the swatch size, so the 64px global button floor can no longer make the circles overlap each other (they did by ~23px on phones) or spill over the clear button in phone landscape. Phones get 48px targets, tablets/desktop keep 72px.

## All-games polish (task 496, 2026-12-24)
- Page uses the shared cozy garden backdrop (`body.playroom`). No gameplay change.
