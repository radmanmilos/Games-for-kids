# Project status

Updated: 2026-12-01
Repository: radmanmilos/Games-for-kids
Branch: main
Release: version 4.0.6 (Little Explorer tap controls fix; pushed to main by the owner's explicit request).

## Current state

- Code gates for 4.0.6 are green locally: `node tools/kitty_smoke.js` 55/0 (including a real button-click displacement check), `node tools/check_fast.js` 10/10. Offline inventories and the `docs/` mirror were regenerated after the manifest version bump; the fast gate confirms both are current.
- CI 46660829669 on the previous head passed Fast, all 33 smoke legs, Release QA, CodeQL and the 40-capture Little Adventure visual review job (10 states × 4 viewports, all files present in the artifact). Only Deploy Pages failed: `actions/upload-pages-artifact@v5` succeeded (51 MB artifact), then `actions/deploy-pages@v5` reported a transient artifact-metadata API error. No code failure; the next push reruns deployment.
- Task 470 (Little Adventure Level 1 completability) is closed: all three seeds finish (88.7/167.8/94.3 sim-s), logic smoke 126/0, level smoke 7/0, CI green on `55ecf40`/`46455996330`.
- Task 471 (Little Adventure environment/character/camera polish, 4.0.5) is closed for automatable work: Q-19 shadows, Q-20 halos, Q-21 completion status, Q-22/Q-23 capture guards and the completion-beam fixes are on `main`. CI 46657168771 and 46639165897 are green; the 46660829669 visual battery captured all states. Remaining visual/device/child gates are owner-run.
- Task 472 (this release) fixed the Little Explorer ◀/▶/jump buttons: taps now hold the input for 160 ms and click-only activation works; audio init can no longer suppress the key write. README, project game notes, tools README, manifest version and generated mirrors are updated.
- Cat Forest tasks 468/469 are done; task 467 retains owner visual/device/child gates. Little Explorer art/gate work (435–452) remains as listed in `project/tasks/ACTIVE.md`.

## Verification discipline

- Fast gate and the canonical game smoke were run locally after the final code change; generated artifacts were rebuilt with `node tools/build_offline.js` and `bash tools/sync-docs.sh`, never hand-edited.
- `node tools/check_release.js` finished green: 41 tools, 1751 checks, 0 fail. Two earlier full-battery runs had only load flakes in untouched games (classroom, puzzle, racing3d, parent); each passed on isolated rerun. Validation state is recorded in `tools/.cache/task472-validation.md`. Post-push CI verification is the last automated check.
- No real-tablet, audio-listening, accessibility or child-playtest claim is made here. Those are tracked in task 473 and are the only work left for the owner.
