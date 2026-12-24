# 🦕 Дино (Dino)

Moved verbatim from `README.md` (2026-10-13 refactor). Keep this file current when the game's behaviour changes; the README only links here.

Purpose:

Run and jump a little dinosaur through ten different prehistoric worlds, hopping across gaps and floating platforms and dodging raptors.

Gameplay:

- Ground-mode platformer (jump/gravity/physics); the child steers with two thumb-friendly controls — ◀▶ on the left edge and a big ⬆ jump button on the right edge.
- Solid ground, floating and moving platforms, auto step-up stairs, and pipes that pop out a mini-raptor every few seconds — bumping just knocks the dino back a little (no fail states).
- Collect the world's emoji (🌺🦜💧🌋💎🐸❄️🌵🌙🏝️) and reach the "ЦИЉ" stone-temple gate.
- 10 themed worlds: Прашума, Тропска долина, Језеро, Вулкан, Пећина, Мочвара, Ледено доба, Пустиња, Ноћни свет, Острво диносауруса.
- Every world has its own synthesized music theme with an ambient layer (jungle birds, lake waves, volcano rumble, cave drips, swamp crickets, ice bells, desert wind, night coos, island surf).
- **Painted art and HiDPI (task 496, 2026-12-24):** each world draws a generated WebP background (`game/assets/scenes/scene-dino-*.webp`, 2048×592), painted terrain caps (`terrain-dino-jungle/volcano/swamp/island` plus reused Explorer caps for the other biomes), painted pipes, a friendly `enemy-raptor` popping from pipes and a `goal-temple` entrance. The shared adventure engine scales its canvas for `devicePixelRatio` (max 2) and supports painted ground, pipe, enemy and gate art.

Educational goals:

- Motor skills
- Timing
- Cause and effect
- Exploration

---

---

Refactoring note (task 250, 2026-10-16): the shared adventure engine now clears held keyboard/touch movement state when pausing on focus loss or document hiding, and touch controls treat `touchcancel` as release. Regression coverage is in `tools/adventure_smoke.js`.
