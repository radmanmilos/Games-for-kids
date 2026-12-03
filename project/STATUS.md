# Project status

Updated: 2026-12-03
Repository: radmanmilos/Games-for-kids
Active branch: `main`
Latest merge: `137d430` (Merge Little Adventure island expansion)
Manifest version: `4.0.8`

## Little Adventure island expansion

The owner-approved village/island expansion is merged to `main`. It includes enterable themed interiors, caves and castle spaces, coins/keys/chests and rewards, enemy lifecycle changes, and bakery/cave/castle word-free illustrated sequence puzzles. Save compatibility, puzzle IDs, answers and rewards were preserved.

Final automated verification on the correction code commit `9939c59bcafbc7912fd249b71214a6a3f31e6825` (feature branch):
- CI run [47174144589](https://github.com/radmanmilos/Games-for-kids/actions/runs/47174144589): overall success.
- Fast gate passed.
- All affected smoke jobs passed; Little Adventure browser smoke **92/92**.
- Offline Release QA **155/155** across 26 games; accessibility impact totals critical=0, serious=0, moderate=0, minor=0.
- The extended Chromium/WebKit device matrix was skipped; it is not counted as passed.
- Four-viewport visual capture completed successfully. Screenshot artifact `little-adventure-qg6-visual-review` was uploaded.
- Screenshot writeback succeeded: commit `5d2e4ea5f7d36d7e20e072c64d31d00a301f14d5` refreshed the screenshot review index and captures.
- Bakery/cave/castle puzzle screenshots were inspected across phone/tablet portrait and landscape. Portrait-tablet orientation warning visibly overlays the puzzle dialog; sequence symbols and shuffled choices are visible in reviewed layouts.

Follow-up correction commit `9939c59` raised the portrait orientation overlay above the puzzle dialog (z-index 70 vs 60), added a browser assertion for that stacking order, strengthened the screenshot-writeback workflow condition with `always()`, and updated mirrored page/offline-manifest data.

## CI status (main)

- Main CI run [47202831238](https://github.com/radmanmilos/Games-for-kids/actions/runs/47202831238) (`Merge Little Adventure island expansion`, push to `main`) failed only in **Deploy Pages**: `deploy-pages@v5` reported "No artifacts named \"github-pages\" were found..." after successful upload (transient artifact lookup). All Fast/Smoke/Release QA/visual jobs were green.
- Failed-job rerun failed with duplicate-artifact collision (rerun re-uploaded `github-pages`, count 2).
- Fresh run [47208003753](https://github.com/radmanmilos/Games-for-kids/actions/runs/47208003753) (docs-only push) hit the same transient "artifact not found" on Deploy Pages. Workflow hardened with one 15s-delayed retry around `deploy-pages@v5` in `.github/workflows/ci.yml`.
- Run [47208799911](https://github.com/radmanmilos/Games-for-kids/actions/runs/47208799911) failed on unrelated `kitty_smoke.js` timing flake (task329/task472 tap-hold release asserted after fixed 200ms; `TAP_HOLD_MS` is 160ms). Smoke hardened to poll up to 500ms; local `kitty_smoke` 55/0. Awaiting green CI on next push.

## Remaining owner-run gates

- Physical Android-tablet interaction, performance and layout check for Little Adventure island expansion.
- Real child playtest and owner feedback/tuning decision for Little Adventure island expansion.

These manual checks have **not** been performed or inferred from browser automation. They remain open after merge. The extended Chromium/WebKit matrix was skipped. No release is claimed until the owner completes the manual gates and approves the outcome.
