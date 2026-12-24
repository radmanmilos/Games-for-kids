# 🧭 Мала истраживачица (Little Explorer, formerly Paper Kitty Adventure)

Moved verbatim from `README.md` (2026-10-13 refactor). Keep this file current when the game's behaviour changes; the README only links here.

Current status:

Integrated into Petrin svet.

Features:

- Side-scrolling platformer
- Canvas renderer
- Touch controls (task 472: a quick click/tap on ◀/▶ moves the hero via a 160 ms minimum hold; held presses and `touchcancel` release still work)
- Physics
- Camera
- Coins (with glow backing for visibility)
- Multiple levels
- Win screen
- Synthesized audio
- Character picker at game start (kitty default / explorer girl, task 90)
- Held input (◀/▶/jump) now releases on `touchcancel` and on pause/blur (task 329)
- Character-specific death sounds (cat for the kitty, "Јао!" for the girl, task 90)
- **Toddler-first (task 125):** soft respawn to last safe position, forgiving platforms (40px tolerance), exploration reward (bonus coin for new areas)
- **Fun speed toggle (task 251):** a 🚀 button under the point counter runs the whole tick 3× faster (hero walks and jumps 3× quicker; OFF on every load — normal speed is the default)
- **Ground band (task 254):** the ground line sits 100px above the canvas bottom (was 140) so the world reads lower on landscape screens, matching Брзи мачак
- **World backgrounds (Gate 3, task 433; WebP since task 495):** all 11 world scenes are storybook-painted backgrounds (spring, summer, autumn, winter-explorer, underground, cave, water, savanna, japan, northpole, egypt), 2048×592, seamless horizontal tiling, sky-dominant with no baked gameplay elements, replacing procedural sky in `draw()`. Since 4.0.18 they are delivered as WebP (q85): 12.8 MB → 411 KB for the 11 scenes (`game/assets/scenes/scene-*.webp`). The only other scene user is `animal_puzzle.js` (`scene-savanna.webp`).
- **Full art set (tasks 435, 444–452, verified 4.0.18):** all 11 worlds use painted terrain tops, pipes, enemies, walkers, goals and collectibles through `ART_REGISTRY`; `pipe-04` (a barrel, rejected by the owner) was removed and the autumn pipe uses `pipe-02`. Five enemy sprites over 60 KB (bat, mole, mouse, oni, piranha) were re-encoded to stay under the 60 KB budget at 512×512 alpha.
- **HiDPI canvas (task 501, 4.0.18):** the canvas backing store is CSS size × `devicePixelRatio` (capped at 2); `viewW`/`viewH` are logical CSS-pixel globals and `resizeCanvas()` / `draw()` apply `ctx.setTransform(dpr, 0, 0, dpr, 0, 0)`. `drawSceneCover` receives the logical `{width: viewW, height: viewH}` box. Sprites are no longer upscaled on 2× tablets; this replaces the earlier 1:1 trade-off.
- **Pilot art glyphs (Gate 4, task 434):** spring static platforms and spawner pipes render via `Art.draw()` with painted glyph WebPs (`terrain-spring-top.webp`, `pipe-spring.webp`, both ≤60 KB real-alpha WebP, ≤60 KB), with `fillRect` fallback for non-spring worlds and while images load.
- **Paper UI kit + painted menu/pits (task 458):** the HUD chips, the round icon buttons, the three modals, the hero tiles, the action button and the worlds picker now use the shared paper-surface kit (`game/styles/components.css`: `.ps-paper`, `.ps-pill--paper`, `.ps-disc--paper`, `.ps-card--paper`, `.ps-panel--paper`, `.ps-btn--paper`; colours in `design-tokens.css`). The picker shows 11 cards, each with a 400×116 thumbnail of its own scene (`game/assets/ui/world-thumbs/`) and the Serbian name. Every letter, icon and arrow stays crisp DOM/SVG. All four seasons draw the same `goal-house`. Pit interiors are painted strips for **water, lava and spikes** (`game/assets/ui/pits/pit-{water,lava,spikes}.webp`, 800×200) with the flat gradient/fill still the fallback and the ripple/bubble/fish animation still procedural. Strips are 4:1 like a real pit and are **tiled at native scale** (never stretched) with a depth gradient and a bank shadow at both ends, so the paint meets the ground cap; `pit-lava` is derived from the water strip by a deterministic molten-ramp remap. The spike strip (task 461) is a near-black field with painted spikes and no depth shading (so the painted spikes stay visible); the dark trench + crisp procedural triangles (58±10 px tall, 22 px pitch) remain the load fallback. Water/lava crops are hue-guarded: a strip whose edge columns are not hazard paint is refused, never shipped.

Educational goals:

- Exploration
- Timing
- Motor skills
- Cause and effect

---

## Rendering notes (task 453, 2026-11-10)

- Scene art is scaled to `groundY` at its true aspect and tiled in world space; every second tile is mirrored so the loop is seamless. The scene's bottom row is continued below the ground line so ground-tile edges blend with the painting.
- Ground, pipes, goals and moving platforms are drawn by their **visible bounds** (`stemBox`, `tileStem`, `drawGoalArt`), top edge flush with the hitbox. Per-world stems live in the module-level `TERRAIN_STEMS` / `PIPE_STEMS`; moving platforms use `platform-07`.
- Japan and Winter ground caps (task 456, 2026-11-14): all 11 worlds now have their own painted ground (`TERRAIN_STEMS`; no interim reuse). The two new tiles (`terrain-japan-top`, `terrain-winter-explorer-top`) are built the same way as the rest of the ground set — `tileStem` repeats the centre 60% of the alpha bbox, and `tools/.cache/make_tile.py` encodes them as [centre strip | mirrored strip] on a 512x512 canvas with an 8px transparent side margin, top trimmed to the first row that is visibly solid (>=50% of the centre columns at alpha >= 128) so sprites stand on the paint instead of on a faint halo.
- `walker-*` sprites still carry a baked ground strip; `WALKER_FOOT` is hand-tuned to the padded art.
- Since 4.0.18 the canvas scales for `devicePixelRatio` (max 2): the backing store is CSS pixels × dpr and the 2D context is pre-scaled so all drawing code still works in logical CSS pixels (`viewW`/`viewH`). This removes sprite upscaling on 2× tablets. Physical Android-tablet performance is still an owner-run check.
