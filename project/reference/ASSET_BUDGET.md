# Asset & Performance Budget

- Date: 2026-12-24 (task 496, release 4.0.19 refresh)
- `game/` total files: 618
- `game/` total bytes: 45,588,971 (~43.48 MiB)
- Note: totals include code, manifests, and assets. Task 496 added 10 generated Space world scenes (`scene-space-*.webp`, 2048×592 q85, ~2.3 MB) and the local `learning-garden.svg` backdrop (~12 KB). Dino scenes and painted art from the pilot are included.
- Service-worker inventory: 617 cache entries / 616 hashed manifest entries (`game/sw-cache-list.json`, `game/offline-manifest.json`).

## By extension

| Ext | Files | Bytes |
|---|---:|---:|
| .png | 41 | 25,317,455 |
| .webp | 304 | 15,493,004 |
| .js | 62 | 1,794,675 |
| .mp3 | 142 | 1,660,077 |
| .html | 29 | 393,477 |
| .ogg | 10 | 368,331 |
| .mjs | 2 | 226,972 |
| .json | 3 | 107,780 |
| .oga | 1 | 83,798 |
| .svg | 14 | 62,405 |
| .css | 7 | 41,665 |
| .woff2 | 2 | 34,308 |
| .md | 1 | 5,024 |

## Notes

- PNG bytes are dominated by review/reference screenshots and legacy images; WebP remains the preferred runtime image format. Explorer scene backgrounds are WebP since 4.0.18.
- Enemy sprite budget: every `enemy-*.webp` is under 60 KB (512×512 alpha).
- Little Adventure runtime remains procedural/code-built; no new external GLB/texture/audio downloads added.
- Performance proof for Little Adventure: `resources/General_reviews/Little_adventure/Quality_Plan/shots/q08_budget/budget.json` (high/med/low × 8 zones, max 154 calls / 59,896 tris).
- For detailed per-file drilldown, regenerate with `Get-ChildItem game -Recurse -File` and group by extension.
