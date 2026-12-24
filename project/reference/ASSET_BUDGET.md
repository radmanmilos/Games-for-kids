# Asset & Performance Budget

- Date: 2026-12-24 (task 495, release 4.0.18 refresh)
- `game/` total files: 591
- `game/` total bytes: 40,409,329 (~38.54 MiB)
- Note: totals include code, manifests, and assets. Task 495 replaced 11 Explorer scene PNGs (12,836,329 B) with WebP (410,902 B), re-encoded 5 enemy sprites to ≤60 KB and deleted the rejected `pipe-04.webp`.
- Service-worker inventory: 590 cache entries / 589 hashed manifest entries (`game/sw-cache-list.json`, `game/offline-manifest.json`).

## By extension

| Ext | Files | Bytes |
|---|---:|---:|
| .png | 41 | 25,317,455 |
| .webp | 278 | 10,327,428 |
| .js | 62 | 1,791,610 |
| .mp3 | 142 | 1,660,077 |
| .html | 29 | 392,248 |
| .ogg | 10 | 368,331 |
| .mjs | 2 | 226,972 |
| .json | 3 | 102,682 |
| .oga | 1 | 83,798 |
| .svg | 13 | 58,573 |
| .css | 7 | 40,823 |
| .woff2 | 2 | 34,308 |
| .md | 1 | 5,024 |

## Notes

- PNG bytes are dominated by review/reference screenshots and legacy images; WebP remains the preferred runtime image format. Explorer scene backgrounds are WebP since 4.0.18.
- Enemy sprite budget: every `enemy-*.webp` is under 60 KB (512×512 alpha).
- Little Adventure runtime remains procedural/code-built; no new external GLB/texture/audio downloads added.
- Performance proof for Little Adventure: `resources/General_reviews/Little_adventure/Quality_Plan/shots/q08_budget/budget.json` (high/med/low × 8 zones, max 154 calls / 59,896 tris).
- For detailed per-file drilldown, regenerate with `Get-ChildItem game -Recurse -File` and group by extension.
