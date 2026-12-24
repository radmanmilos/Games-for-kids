# Пронађи пут до куће (Maze)

**Registry id:** maze
**Route:** `game-maze`
**Page:** `game/pages/maze.html`
**Engine:** `game/games/maze.js`
**Smoke:** `tools/maze_smoke.js`

## Gameplay

- Drag the bear (🐻) along a wide stone path through the garden to the house (🏠). A tap/pointer drag works on touch and mouse.
- Three mazes of increasing length: a first bend (5×3), a zigzag (5×4) and a long way round (6×4). Each maze is a single direction-run path, so it has no dead ends and cannot trap the child.
- A drop that strays from the path gently returns the token to the last reached stone; it is never punished. A retry button restarts the current path.
- There is no timer, trap or score. Completion moves to the next maze after a short celebration.

## Controls and accessibility

- The board is a stage of stones and hedge walls; the token uses percentage positioning so the layout stays correct at every viewport.
- A retry button has a Serbian aria-label; prompts and feedback are Serbian Cyrillic and use Serbian speech.
- The bear is a large draggable token with generous touch handling.

## Educational goals

- Path following and visual-motor control
- Direction and sequence planning
- Persistence with gentle correction

## Verification

- `node tools/run_all.js maze_smoke.js`
- `node tools/check_fast.js`
- Deterministic review state: `INIT` (the first maze starts directly).
