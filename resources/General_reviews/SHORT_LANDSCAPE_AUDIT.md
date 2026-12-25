# Short-landscape audit — 844×390 (spec §11)

Generated: 2026-12-25 10:42 UTC · `node tools/short_landscape_audit.js`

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
| `hub` | 🌈 Петрин свет | 59 | OK | 0 | 0 |
| `animals` | (none) | 72 | OK | 0 | 0 |
| `animal_counting` | Изброј животиње | 68 | OK | 0 | 0 |
| `animal_memory` | Памтилица животиња | 62 | OK | 0 | 0 |
| `animal_puzzle` | Слагалица | 72 | OK | 0 | 0 |
| `classroom` | Учионица | 72 | OK | 0 | 0 |
| `compare` | Где има више? | 66 | OK | 0 | 0 |
| `sorting` | Разврстај! | 66 | OK | 0 | 0 |
| `phonics` | (none) | 66 | OK | 0 | 0 |
| `sequencing` | Постави у редослед! | 66 | OK | 0 | 0 |
| `rhythm` | Слушај, па понови | 66 | OK | 0 | 0 |
| `spatial` | Где је лопта? | 66 | OK | 0 | 0 |
| `maze` | Пронађи пут до куће | 70 | OK | 0 | 0 |
| `coloring` | Кока | 72 | OK | 0 | 0 |
| `tracing` | Писање | 72 | OK | 0 | 0 |
| `piano` | Клавир | 72 | OK | 0 | 0 |
| `shapes` | (none) | 72 | OK | 0 | 0 |
| `matching_game` | (none) | 72 | OK | 0 | 0 |
| `driving` | (none) | 70 | OK | 0 | 0 |
| `ocean` | (none) | 70 | OK | 0 | 0 |
| `dino` | (none) | 70 | OK | 0 | 0 |
| `space` | (none) | 70 | OK | 0 | 0 |
| `racing3d` | 🏎️ Мала тркачица 3Д | 32 | OK | 0 | 0 |
| `explorer` | Свет | 64 | OK | 0 | 0 |
| `fastcat` | (none) | 64 | OK | 0 | 0 |
| `cat_forest` | (none) | 66 | OK | 0 | 0 |
| `little_adventure` | Мала авантура | 72 | OK | 0 | 0 |
| `water_sort` | Башта боја | 68 | OK | 0 | 0 |
| `explorer2` | Мала истраживачица 2 | 69 | OK | 0 | 0 |
| `parent` | 🔒 За родитеље | 72 | OK | 0 | 0 |

**Summary:** 30 surfaces · 30 OK · 0 WARN · 0 FAIL · 0 error · 0 individual failures.

## Notes

- `hub`: back: none on this surface · modal: none open in the default state
- `animals`: modal: none open in the default state · accepted: stage-led wordless screen by design (task 217 adjudication)
- `animal_counting`: modal: none open in the default state
- `animal_memory`: modal: none open in the default state
- `animal_puzzle`: stage: no .board-slot/.piece elements in the default state (board not audited here) · modal: none open in the default state
- `classroom`: modal: none open in the default state
- `compare`: modal: none open in the default state
- `sorting`: modal: none open in the default state
- `phonics`: modal: none open in the default state · accepted: stage-led wordless screen by design (task 217 adjudication)
- `sequencing`: modal: none open in the default state
- `rhythm`: modal: none open in the default state
- `spatial`: modal: none open in the default state
- `maze`: modal: none open in the default state
- `coloring`: modal: none open in the default state
- `tracing`: modal: none open in the default state
- `piano`: modal: none open in the default state
- `shapes`: modal: none open in the default state · accepted: stage-led wordless screen by design (task 217 adjudication)
- `matching_game`: modal: none open in the default state · accepted: stage-led wordless screen by design (task 217 adjudication)
- `driving`: modal: none open in the default state · accepted: stage-led wordless screen by design (task 217 adjudication)
- `ocean`: modal: none open in the default state · accepted: stage-led wordless screen by design (task 217 adjudication)
- `dino`: modal: none open in the default state · accepted: stage-led wordless screen by design (task 217 adjudication)
- `space`: modal: none open in the default state · accepted: stage-led wordless screen by design (task 217 adjudication)
- `racing3d`: modal: none open in the default state
- `fastcat`: accepted: stage-led wordless screen by design (task 217 adjudication)
- `cat_forest`: modal: none open in the default state · accepted: stage-led wordless screen by design (task 217 adjudication)
- `little_adventure`: modal: none open in the default state
- `water_sort`: modal: none open in the default state
- `explorer2`: modal: none open in the default state
- `parent`: modal: none open in the default state
