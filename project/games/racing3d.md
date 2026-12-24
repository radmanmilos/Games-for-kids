# Мала тркачица 3Д (Racing 3D)

**Registry id:** racing3d
**Route:** `game-racing3d`
**Page:** `game/pages/racing3d.html`
**Engine:** `game/games/racing3d.mjs` (ES module; the only ES-module game, so it needs HTTP, not `file://`)
**Config:** `game/games/racing-config.js` (8 worlds, music, obstacle types) and `game/games/racing3d-config.js` (3D extras, kart colours)
**Smoke:** `tools/racing3d_smoke.js`

## Gameplay

- A three.js 3D kart race through 8 worlds: Ливада, Плажа, Снег, Слаткиш, Џунгла, Свемир, Ноћ and Фарма.
- The child picks a world and a kart colour, then taps **Крени!**. Steering is hovercraft-like: the whole kart glides sideways with a slight lean and nose yaw.
- Each race has 3 laps/laps counter (shown as «Круг 1/3») and a finish line. Obstacles (puddle, rock, barricade) slow the kart; they never end the race, and there are no lives or fail states.
- Collectible pickups give a small sparkle burst. Reaching the finish opens a celebration with **Следећи свет** and **Играј поново!**.
- Save data (`racing3dSave`) stores wins, the last world and the last kart colour. Wins are recorded only on a real finish.

## Controls

- Two large round steering buttons (⬅ / ➡) in the left and right screen halves (tablet-first thumb zones), plus keyboard arrows / `A` and `D`.
- On a portrait tablet the game asks the child to turn the device sideways (**Окрени уређај водоравно**).
- World and music buttons sit in the HUD; a restart button is available on the race screen.

## Accessibility and performance

- Child-facing text, labels, countdown speech and music are Serbian Cyrillic/Serbian.
- `prefers-reduced-motion: reduce` disables the obstacle shake, FOV/scale pulse and speed-line streaks while keeping steering, slowdown feedback and sound.
- Rendering uses a capped pixel ratio (max 2) and a fixed particle pool (`MAX_PARTICLES`).

## Verification

- `node tools/run_all.js racing3d_smoke.js` (uses deterministic `step(1/60)` frames)
- `node tools/check_fast.js`
- The smoke requires an HTTP server; opening the page from `file://` leaves the HUD without booting the game.

## Known owner gate

- Physical Android-tablet performance is an owner-run check. World/kart persistence is local-only; parent reset clears local data.
