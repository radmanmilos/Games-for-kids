# Project status

Updated: 2026-12-18
Repository: radmanmilos/Games-for-kids
Main HEAD at release merge: `a5a76d7f1afe8862e8deb3e9879ec6e92fd8a6f1`
Current main includes the post-merge task/status documentation commits.
Merged delivery: [PR #35 — Polish Башта боја with tactile glass and playful feedback](https://github.com/radmanmilos/Games-for-kids/pull/35)
Manifest version: `4.0.10`
Task index next number: `488`

## Башта боја release

PR #35 is merged to `main`. The original game implementation was previously merged via PR #33. This release includes the follow-up visual and interaction polish:
- Curved, layered glass-vase rendering with reflective rims, optical highlights, inner depth and softer shadows.
- Occasional flower-shaped and bulb-shaped vase silhouettes.
- Animated source tilt, coloured pour stream and receiving-vase response for legal pours.
- Gentle bottle wobble and board nudge for invalid moves.
- Bottle bloom and restrained sparkle celebration on completion.
- Reduced-motion handling for the new decorative effects.
- Browser smoke coverage for the visual and interaction effects.

The special bottle is currently a visual silhouette variation only. A colour-locked target-bottle objective is not included; it remains a possible follow-up requiring deterministic solvability coverage.

## Release version and offline integrity

Both `game/manifest.json` and `docs/manifest.json` are verified at version `4.0.10`. Both matching offline inventories include the exact SHA-256 and byte count for `manifest.json`:
- SHA-256: `33c23a258e853095b17ccc0f25b0351fad131ba37526e5560acc117dbed32158`
- Size: `622` bytes

The first CI run after the version bump caught the stale inventory values; those entries were corrected, and the subsequent CI run passed offline inventory validation.

## Verification

GitHub Actions PR run [50398932676](https://github.com/radmanmilos/Games-for-kids/actions/runs/50398932676) passed:
- Fast gate, including syntax, generated artifacts, offline inventory, docs budgets, art integrity and hub smoke.
- `water_sort_smoke.js`.
- `sw_update_smoke.js`.
- Release QA: offline E2E, accessibility report and repository contract guards.
- Four-viewport visual review for hub and Башта боја INIT / PLAY / LEVEL_12 / WIN.
- Screenshot capture writeback to the feature branch.

Push run [50398928732](https://github.com/radmanmilos/Games-for-kids/actions/runs/50398928732) passed the Fast gate. The merge commit triggered a new main-branch CI run; its status was queued at the last check and must not yet be described as passed.

## Remaining owner checks

Task 488 remains IN PROGRESS until the owner tests the game on an Android tablet and gathers real-child playtest feedback. Automated CI does not replace those checks. The feature is merged and available from main for owner testing.

## Verification limits

No local checkout or shell was available in this session. Local `git status --short`, `node tools/archive_tasks.js`, `node tools/build_offline.js`, `bash tools/sync-docs.sh`, and local test commands were not run. GitHub Actions verified the committed source, generated-file parity and offline inventory. No task was marked DONE, so the task archive/index was not changed.
