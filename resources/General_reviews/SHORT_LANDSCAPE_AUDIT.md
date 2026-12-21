# Short-landscape audit — 844×390 (spec §11)

Generated: 2026-12-21 09:47 UTC · `node tools/short_landscape_audit.js`

Every surface (hub + every registry app) measured at **844×390** against the
Master Visual/UX plan §11 checklist: header budget 56–72 px, board-first,
no h-overflow, no clipped chrome, no title behind the back button, no
unreachable control, no essential text under 12 px. Animations are paused
and fonts settled before measuring, so the numbers are deterministic.

**FAIL = §11 violation (the V3.2 worklist, to fix in §11 order: remove
decoration → collapse secondary text → move secondary controls → resize
stage → only then reduce non-critical typography). WARN = needs a human
adjudication. The tool exits 1 while any FAIL remains.**

| Surface | Title | Header px | Verdict | Fails | Warns |
|---|---|---:|---|---:|---:|
| `hub` | 🌈 Петрин свет | 84 | WARN | 0 | 1 |
| `animals` | (none) | 72 | WARN | 0 | 1 |
| `animal_counting` | Изброј животиње | 72 | WARN | 0 | 1 |
| `animal_memory` | Памтилица животиња | 62 | OK | 0 | 0 |
| `animal_puzzle` | Слагалица | 72 | OK | 0 | 0 |
| `classroom` | Учионица | 72 | OK | 0 | 0 |
| `compare` | Где има више? | 89 | WARN | 0 | 1 |
| `sorting` | Разврстај! | 92 | WARN | 0 | 1 |
| `phonics` | (none) | 66 | WARN | 0 | 1 |
| `sequencing` | Постави у редослед! | 66 | OK | 0 | 0 |
| `rhythm` | Слушај, па понови | 66 | OK | 0 | 0 |
| `spatial` | Где је лопта? | 66 | OK | 0 | 0 |
| `maze` | Пронађи пут до куће | 92 | WARN | 0 | 1 |
| `coloring` | Кока | 72 | OK | 0 | 0 |
| `tracing` | Писање | 72 | OK | 0 | 0 |
| `piano` | Клавир | 72 | OK | 0 | 0 |
| `shapes` | (none) | 72 | WARN | 0 | 1 |
| `matching_game` | (none) | 72 | WARN | 0 | 1 |
| `driving` | (none) | 70 | WARN | 0 | 1 |
| `ocean` | (none) | 70 | WARN | 0 | 1 |
| `dino` | (none) | 70 | WARN | 0 | 1 |
| `space` | (none) | 70 | WARN | 0 | 1 |
| `racing3d` | 🏎️ Мала тркачица 3Д | 32 | OK | 0 | 0 |
| `explorer` | Свет | 64 | OK | 0 | 0 |
| `fastcat` | (none) | 64 | WARN | 0 | 1 |
| `cat_forest` | (none) | 66 | WARN | 0 | 1 |
| `little_adventure` | Мала авантура | 72 | OK | 0 | 0 |
| `water_sort` | Башта боја | 68 | OK | 0 | 0 |
| `parent` | 🔒 За родитеље | 72 | OK | 0 | 0 |

**Summary:** 29 surfaces · 14 OK · 15 WARN · 0 FAIL · 0 error · 0 individual failures.

## Warnings — adjudicate

### `hub`

- WARN: header budget: top chrome reaches 84px (spec §11.1: 56–72px)

### `animals`

- WARN: no header text visible (.ps-title / h1 / .count-title / #*-prompt) — stage-led page? adjudicate

### `animal_counting`

- WARN: header budget: top chrome reaches 72px (spec §11.1: 56–72px)

### `compare`

- WARN: header budget: top chrome reaches 89px (spec §11.1: 56–72px)

### `sorting`

- WARN: header budget: top chrome reaches 92px (spec §11.1: 56–72px)

### `phonics`

- WARN: no header text visible (.ps-title / h1 / .count-title / #*-prompt) — stage-led page? adjudicate

### `maze`

- WARN: header budget: top chrome reaches 92px (spec §11.1: 56–72px)

### `shapes`

- WARN: no header text visible (.ps-title / h1 / .count-title / #*-prompt) — stage-led page? adjudicate

### `matching_game`

- WARN: no header text visible (.ps-title / h1 / .count-title / #*-prompt) — stage-led page? adjudicate

### `driving`

- WARN: no header text visible (.ps-title / h1 / .count-title / #*-prompt) — stage-led page? adjudicate

### `ocean`

- WARN: no header text visible (.ps-title / h1 / .count-title / #*-prompt) — stage-led page? adjudicate

### `dino`

- WARN: no header text visible (.ps-title / h1 / .count-title / #*-prompt) — stage-led page? adjudicate

### `space`

- WARN: no header text visible (.ps-title / h1 / .count-title / #*-prompt) — stage-led page? adjudicate

### `fastcat`

- WARN: no header text visible (.ps-title / h1 / .count-title / #*-prompt) — stage-led page? adjudicate

### `cat_forest`

- WARN: no header text visible (.ps-title / h1 / .count-title / #*-prompt) — stage-led page? adjudicate

## Notes

- `hub`: back: none on this surface · modal: none open in the default state
- `animals`: modal: none open in the default state
- `animal_counting`: modal: none open in the default state
- `animal_memory`: modal: none open in the default state
- `animal_puzzle`: stage: no .board-slot/.piece elements in the default state (board not audited here) · modal: none open in the default state
- `classroom`: modal: none open in the default state
- `compare`: modal: none open in the default state
- `sorting`: modal: none open in the default state
- `phonics`: modal: none open in the default state
- `sequencing`: modal: none open in the default state
- `rhythm`: modal: none open in the default state
- `spatial`: modal: none open in the default state
- `maze`: modal: none open in the default state
- `coloring`: modal: none open in the default state
- `tracing`: modal: none open in the default state
- `piano`: modal: none open in the default state
- `shapes`: modal: none open in the default state
- `matching_game`: modal: none open in the default state
- `driving`: modal: none open in the default state
- `ocean`: modal: none open in the default state
- `dino`: modal: none open in the default state
- `space`: modal: none open in the default state
- `racing3d`: modal: none open in the default state
- `cat_forest`: modal: none open in the default state
- `little_adventure`: modal: none open in the default state
- `water_sort`: modal: none open in the default state
- `parent`: modal: none open in the default state
