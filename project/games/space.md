# 🚀 Свемир (Space)

Moved verbatim from `README.md` (2026-10-13 refactor). Keep this file current when the game's behaviour changes; the README only links here.

Purpose:

Fly a little rocket through ten different space worlds, weaving between meteors, asteroids and UFOs and collecting the world's emoji on the way to the glowing "ЦИЉ" portal.

Gameplay:

- Fly-mode adventure (free 2D movement, no gravity); the child steers with two thumb clusters — ◀▶ on the left edge and ▲▼ on the right edge.
- Dodge meteors, asteroids, comets, UFOs (some patrol side to side), ring bands, planets, satellites and black holes — bumping just knocks the rocket back a little (no fail states). A friendly alien makes a cameo.
- Collect the world's emoji (⭐🌙🔴💫🪐🌪️❄️🛰️🌌🕳️) and reach the "ЦИЉ" portal gate.
- 10 themed worlds: Звездано небо, Месечева стаза, Црвена планета, Астероидни појас, Сатурнови прстенови, Јупитеров вихор, Ледени месец, Свемирска станица, Галаксија, Дубоки свемир.
- Every world has its own synthesized music theme with an ambient layer (twinkling bells, moon flutes, desert wind, asteroid rumble, icy rings, station chimes, galaxy waves).

Educational goals:

- Motor skills
- Timing
- Cause and effect
- Exploration

---

---

Refactoring note (task 250, 2026-10-16): the shared adventure engine now clears held keyboard/touch movement state when pausing on focus loss or document hiding, and touch controls treat `touchcancel` as release. Regression coverage is in `tools/adventure_smoke.js`.

## 2026-11-04 (OpenCode/Big Pickle)
- Painted art wiring + baseline smoke greening (tasks 341-352). See commit dfe4155.

## Painted world scenes (task 496, 2026-12-24)
- All ten space worlds now draw a generated painted background (`game/assets/scenes/scene-space-*.webp`, 2048×592 WebP q85, ~2.3 MB total) through the shared adventure engine's tiled scene layer, with the original flat sky as fallback. The shared HiDPI canvas scaling from the Dino pilot applies here too.
