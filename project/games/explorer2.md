# Мала истраживачица 2: Изгубљена светла (`explorer2`)

Story-driven 2.5D canvas platformer for young children. Offline, Serbian Cyrillic text and Serbian speech. Page: `game/pages/explorer2.html`.

## What the child does

- Runs and jumps through 14 levels in four chapters (Прашума, Пећина, Ледена земља, Ватрена гора).
- Collects glowing lights (`✨ n/m` in the HUD). Lights are optional for reaching the goal but count as score.
- Stomps walkers, hoppers and flyers (one jump on the head). A side touch costs one heart.
- Avoids thorn patches. When a hit costs a heart, a ring marks its source for 0.6 seconds. A pointer shows the side of enemy contact or points down at the spikes. Respawning clears the marker.
- In level 7 (Камене полице), mint edges and up arrows mark the shelves and lift you can jump through from below. Follow the lights up the staggered shelves for the heart, then over the spikes to the lift. The hopper patrol starts beyond the landing light.
- Beats one guardian at the end of each chapter with three stomps. The lantern door at the end of a level only opens after the guardian falls.
- Plays one light-catching mini-game after each chapter (four variants: drift, bounce, fall, chase) and earns a skill:
  - chapter 1 → двоструки скок (one air jump),
  - chapter 2 → срце светлости (six hearts),
  - chapter 3 → магнет за светла (nearby lights fly to the hero),
  - chapter 4 → the ending.

## Controls

- Touch: left, right and jump buttons (`#e2-controls [data-act]`).
- Keyboard: arrows or WASD to move, Space/Z/X to jump, Up/Down (W/S) to step between the three depth lanes, Escape or P for pause.
- Input is layered (task 501): keyboard booleans plus a held-pointer count per action, and each touch pointer is captured by the button that started it. Two fingers (left + jump) stay independent, a small finger slide no longer drops the press, and a key plus a finger never cancel each other.
- A very quick tap still jumps: the jump cut only applies after 5 ticks, so a one-frame press cannot shrink the jump to a stipple.

## Feel numbers (`game/games/explorer2-config.js`)

- Jump 944 start speed, rise gravity 2623, fall 4721 (1.8x), apex hover, jump cut 0.5, 0.13 s coyote time, 0.15 s jump buffer (task 501 widened both for young players).
- Gaps in the levels stay under 170 world units and steps under 150 (one jump is about 170 high), so one jump clears them. Floating slabs use the same budget.

## Files

- `explorer2-config.js` — data only: physics, camera, 14 levels, story cards, mini-game variants.
- `explorer2-core.js` — fixed-tick loop, physics, lights, enemies, guardians, checkpoints, level flow, save.
- `explorer2-render.js` — parallax from one painted scene anchored on the ground line, per-world ground art, slabs and moving platforms, lights, hearts, enemies, guardian, explorer hero, lantern veil for dark scenes.
- `explorer2-ui.js` — HUD, story and level cards, mini-game, speech, input.
- `tools/explorer2_smoke.js` — 58 headless checks including a keyboard run through level 7 with all 18 lights (`node tools/explorer2_smoke.js`).

- **Secret climb (task 501):** above the first floating slab of every level sit two extra ledges (`sec()`: 500 and 375, each 125 up) with two bonus lights and the level's heart on the top shelf. All 14 hearts now sit at y 345, and the reach audit proves every secret surface, light and heart is reachable with one jump.
- **HUD (task 501):** two compact corner cards instead of a centred chip row — level number and name plus a gold progress bar on the left, light counter and drawn SVG hearts on the right. On a short landscape screen the chapter label hides and the cards shrink, so the play area stays clear.

## Save

`localStorage` key `explorer2.save.v1`: `{ unlocked, stars, done, skills }`. Blocked storage only disables saving; the game still plays. Reset with `window.__explorer2.resetProgress()`.

## Art

All scenery reuses the approved painted Dino panoramas (`game/assets/scenes/scene-dino-*.webp`). The hub tile uses the approved `star` cut-out.

Task 501: the hero is no longer drawn on the canvas — she uses the same painted frames as Мала истраживачица 1 (`game/assets/images/explorer/01_idle_right.png` … `05_jump_right.png`, 237×329, drawn 86 world units tall, mirrored for left, idle cycle of three frames). The vector explorer stays as the fallback until the PNGs decode. Enemies and the guardian are still drawn on the canvas. No new image assets were added.

Polish round (task 499, 2026-12-25):

- **Scenery alignment:** every parallax layer is anchored so the painting's own floor sits on the level's ground line (`groundTop`). Holes show a dark earth gradient (`drawPitDepth`), not the page colour.
- **Ground per world:** `E.GROUND[world]` gives each scene its own body colours, lip, accent and cap shape (`grass`, `rock`, `snow`, `sand`, `mud`, `ash`) plus a pattern (tuft, pebble, crack, sparkle, dune, ember, shell, puddle).
- **Verticality:** levels climb through tiers at y 760, 620 and 600/610 with floating slabs (`led`) and up to two moving platforms (`mv`: 'x' patrol or 'y' lift) per level. The hero is carried by a moving platform she stands on.
- **Heart pickups:** one per level, on a high slab; touching it restores one heart up to the maximum and is counted in `heartsTaken`.
- **New art:** the explorer has boots, a belted coat, a trailing scarf, a satchel, a face with eyes, blush and a smile, and a lantern with a halo (drawn 1.32x the hitbox). Walkers are beetles with six legs and antennae, hoppers are spotted frogs with blinking eyes, flyers are moths with four wings and dust spots, and the guardian is a floating cloaked spirit with a wavy hem, a glowing crystal crown and heart pips.
