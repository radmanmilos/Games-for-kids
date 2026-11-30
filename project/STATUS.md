# Project status

Updated: 2026-11-30
Repository: `radmanmilos/Games-for-kids`
Branch: `main`
Release: version `4.0.4` (Little Adventure terrain/runtime correction; release gate still open).

## Little Adventure — Level 1 expansion

- Latest visual-terrain commit: `3d834f3a25ba0fcc83ddd72dc6638c6635b226c3`. Fast CI, Little Adventure quality smoke, service-worker update smoke and CodeQL passed. Browser smoke failed at W1 because `window.__little_adventure.state().webgl` was unavailable; the runtime's outer catch previously hid the startup exception.
- Follow-up fix `daaf731` (2026-11-30, OpenCode/Big Pickle): `buildDecor` referenced `forbiddenRects` outside its scope, so the world threw `ReferenceError` on boot and the smoke hook never appeared. It now returns `planner.forbiddenRects`. Local LA smoke 49/0, quality 70/0, check_fast 10/10; offline manifest and docs mirror regenerated.
- CI 46482540268 is fully green on `daaf731` (Fast, Little Adventure browser smoke, sw_update, Release QA, Deploy Pages); CodeQL 46482539085 is green.
- QG2 visual review remains a user gate. Fresh Q-06/Q-08 screenshots, measured performance budgets, tablet testing and child playtesting remain outstanding.

## Other project work

- Cat Forest tasks 468/469 are documented as complete; task 467 remains open for owner visual/device/child gates.
- Little Explorer automatable Q-plan work is reported complete through Q-23. Owner-run tablet, accessibility, child playtesting, QG6 review and release sign-off remain.

## Verification discipline

- Latest source files and commit state were fetched from GitHub before this correction.
- Targeted terrain surface and buffer checks passed in the JavaScript tool runtime. No local Node, browser/WebGL, tablet or child-playtest checks were run.
- CI is required to validate browser startup and the revised smoke diagnostic before this segment is considered verified.
